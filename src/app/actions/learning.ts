"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  requireAuth,
  requireRole,
  requireCourseEnrollment,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { evaluateAndIssueCertificate } from "@/lib/certificates";
import { sendParentAcademicReport } from "@/lib/parent-reports";
import { normalizeLearningType } from "@/lib/course-types";

const DEFAULT_COURSE_THUMBNAIL =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800";

function sanitizeSafeImageUrl(raw: string | null | undefined, fallback: string): string {
  if (!raw || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Fall through to fallback
  }
  return fallback;
}

function sanitizeReviewText(raw: string): string {
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

/**
 * Mark a lesson as completed, calculate course progress, and auto-issue certificate at 100%.
 * Strictly requires the student to be actively enrolled in the course.
 */
export async function toggleLessonProgress(lessonId: string, courseSlug: string) {
  const user = await requireAuth();

  // Find lesson and verify course
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      section: {
        include: {
          course: {
            include: {
              sections: {
                include: { lessons: true },
              },
            },
          },
        },
      },
    },
  });

  if (!lesson) {
    throw new Error("Lesson not found");
  }

  const course = lesson.section.course;

  // Enforce server-side course enrollment authorization
  await requireCourseEnrollment(user.id, course.id);

  // Toggle progress in DB
  const existingProgress = await db.lessonProgress.findUnique({
    where: {
      userId_lessonId: {
        userId: user.id,
        lessonId: lesson.id,
      },
    },
  });

  const nextState = !existingProgress?.isCompleted;

  // Execute progress, enrollment recalculation, and certificate issuance inside an atomic ACID transaction
  await db.$transaction(async (tx) => {
    // 1. Upsert LessonProgress
    await tx.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: user.id,
          lessonId: lesson.id,
        },
      },
      update: {
        isCompleted: nextState,
        completedAt: nextState ? new Date() : null,
      },
      create: {
        userId: user.id,
        lessonId: lesson.id,
        isCompleted: nextState,
        completedAt: nextState ? new Date() : null,
      },
    });

    // 2. Recalculate total course progress
    const allCourseLessonIds = course.sections.flatMap((s) =>
      s.lessons.map((l) => l.id)
    );
    const totalLessons = allCourseLessonIds.length;

    const completedCount = await tx.lessonProgress.count({
      where: {
        userId: user.id,
        lessonId: { in: allCourseLessonIds },
        isCompleted: true,
      },
    });

    const progressPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    // 3. Upsert Enrollment record
    await tx.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        },
      },
      update: {
        progress: progressPercent,
        completedAt: progressPercent === 100 ? new Date() : null,
      },
      create: {
        userId: user.id,
        courseId: course.id,
        progress: progressPercent,
        completedAt: progressPercent === 100 ? new Date() : null,
      },
    });

    // 4. Rigorous Certificate Eligibility Evaluation (100% lessons + passed quiz if required)
    if (progressPercent === 100) {
      await evaluateAndIssueCertificate(user.id, course.id, tx);
    }
  });

  revalidatePath(`/courses/${courseSlug}/learn/${lessonId}`);
  revalidatePath(`/dashboard/student`);
  revalidatePath(`/dashboard/student/certificates`);
  revalidatePath(`/courses/${courseSlug}`);
}

/**
 * Explicit Student Certificate Claim Action.
 * Verifies that all course requirements (lessons, quizzes, assignments) are 100% completed and cleared.
 */
export async function claimCertificateAction(courseId: string) {
  const user = await requireAuth();
  await requireCourseEnrollment(user.id, courseId);

  const result = await evaluateAndIssueCertificate(user.id, courseId);
  if (!result.eligible) {
    throw new Error(result.reason || "You have not yet cleared all course requirements.");
  }

  const course = await db.course.findUnique({
    where: { id: courseId },
    select: { slug: true },
  });

  if (course) {
    revalidatePath(`/courses/${course.slug}`);
    revalidatePath(`/courses/${course.slug}/learn`);
  }
  revalidatePath(`/dashboard/student`);
  revalidatePath(`/dashboard/student/certificates`);

  // Under-18 Milestone: Notify parent of earned digital certificate
  try {
    const student = await db.user.findUnique({
      where: { id: user.id },
      select: { age: true, parentEmail: true },
    });
    if (student?.age !== null && student?.age !== undefined && student.age < 18 && student.parentEmail) {
      await sendParentAcademicReport({
        studentId: user.id,
        courseId,
        reportType: "CERTIFICATE_ACHIEVED",
        customNote: `Academic Milestone: Your child has officially graduated and earned verified certificate ${result.certificate?.certificateCode} with honors!`,
      });
    }
  } catch {
    // Non-blocking telemetry
  }

  return {
    success: true,
    certificateCode: result.certificate?.certificateCode,
    grade: result.certificate?.grade,
    newlyIssued: result.newlyIssued,
  };
}

/**
 * Submit Course Assessment Quiz and record attempt in database.
 * Strictly verifies the student is actively enrolled in the course.
 */
export async function submitQuizAttempt(
  quizId: string,
  answers: Record<string, number>
) {
  const user = await requireAuth();

  const quiz = await db.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: true,
      course: true,
    },
  });

  if (!quiz) {
    throw new Error("Quiz not found");
  }

  // Enforce server-side course enrollment authorization
  await requireCourseEnrollment(user.id, quiz.courseId);

  let correctCount = 0;
  quiz.questions.forEach((q) => {
    if (answers[q.id] === q.correctIndex) {
      correctCount += 1;
    }
  });

  const scorePercent =
    quiz.questions.length > 0
      ? Math.round((correctCount / quiz.questions.length) * 100)
      : 0;

  const passed = scorePercent >= quiz.passingScore;

  // Persist submission in database
  const submission = await db.quizSubmission.create({
    data: {
      quizId: quiz.id,
      userId: user.id,
      score: scorePercent,
      passed,
    },
  });

  // If passed, evaluate whether all requirements are now satisfied to issue certificate
  if (passed) {
    await evaluateAndIssueCertificate(user.id, quiz.courseId);
  }

  // Under-18 Milestone: Notify parent of quiz assessment results
  try {
    const student = await db.user.findUnique({
      where: { id: user.id },
      select: { age: true, parentEmail: true },
    });
    if (student?.age !== null && student?.age !== undefined && student.age < 18 && student.parentEmail) {
      await sendParentAcademicReport({
        studentId: user.id,
        courseId: quiz.courseId,
        reportType: "QUIZ_RESULT",
        customNote: `Assessment Update: Your child achieved ${scorePercent}% on "${quiz.title}" (${passed ? "Passed ✓" : "Needs Review"}).`,
      });
    }
  } catch {
    // Non-blocking telemetry
  }

  revalidatePath(`/dashboard/student`);
  revalidatePath(`/dashboard/student/certificates`);
  revalidatePath(`/dashboard/student/quizzes`);

  const questionResults = quiz.questions.map((q) => {
    const selected = answers[q.id] !== undefined ? answers[q.id] : null;
    const isCorrect = selected === q.correctIndex;
    return {
      questionId: q.id,
      selectedOption: selected,
      correctOption: q.correctIndex,
      isCorrect,
      explanation: q.explanation || null,
    };
  });

  return {
    submissionId: submission.id,
    score: scorePercent,
    passed,
    passingScore: quiz.passingScore,
    correctCount,
    totalQuestions: quiz.questions.length,
    questionResults,
  };
}

/**
 * Submit student review for a course.
 * Strictly checks that the student is enrolled in the course.
 */
export async function submitCourseReview(formData: FormData) {
  const user = await requireAuth();

  const courseId = formData.get("courseId") as string;
  const courseSlug = formData.get("courseSlug") as string;
  const parsedRating = parseInt(formData.get("rating") as string, 10);
  const rating = Number.isFinite(parsedRating)
    ? Math.max(1, Math.min(5, parsedRating))
    : 5;
  const comment = sanitizeReviewText((formData.get("comment") as string) || "");

  if (!courseId || !comment) {
    return;
  }

  // Enforce server-side course enrollment authorization
  await requireCourseEnrollment(user.id, courseId);

  await db.review.upsert({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId,
      },
    },
    update: {
      rating,
      comment,
      createdAt: new Date(),
    },
    create: {
      userId: user.id,
      courseId,
      rating,
      comment,
    },
  });

  revalidatePath(`/courses/${courseSlug}`);
}

/**
 * Trainer/Admin: Create New Course in Database.
 * Strictly enforces TRAINER or ADMIN role.
 */
export async function createCourseAction(formData: FormData): Promise<void> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      redirect("/dashboard/trainer?approval=pending");
    }
  }

  const title = (formData.get("title") as string)?.trim();
  const subtitle = (formData.get("subtitle") as string)?.trim();
  const description = (formData.get("description") as string)?.trim();
  const categoryId = formData.get("categoryId") as string;
  const rawLevel = ((formData.get("level") as string) || "BEGINNER").toUpperCase();
  const level = ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(rawLevel)
    ? rawLevel
    : "BEGINNER";
  const learningType = normalizeLearningType(
    formData.get("learningType") as string,
    "RECORDED"
  );
  const parsedPrice = parseFloat(formData.get("price") as string);
  const price = Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;
  const thumbnail = sanitizeSafeImageUrl(
    formData.get("thumbnail") as string,
    DEFAULT_COURSE_THUMBNAIL
  );

  if (!title || !description || !categoryId) {
    return;
  }

  // Generate unique slug with cryptographic randomness
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;

  // Create course with default introductory section and lesson
  const newCourse = await db.course.create({
    data: {
      title,
      slug,
      subtitle,
      description,
      price,
      level,
      learningType,
      thumbnail,
      published: true,
      instructorId: user.id,
      categoryId,
      sections: {
        create: {
          title: "Module 1: Orientation & Core Fundamentals",
          order: 1,
          lessons: {
            create: [
              {
                title: "Welcome to the Course & Environment Setup",
                duration: "12 mins",
                content: "Detailed walkthrough of course tools, repositories, and learning objectives.",
                videoUrl: null,
                isFree: true,
                order: 1,
              },
            ],
          },
        },
      },
    },
  });

  revalidatePath("/courses");
  revalidatePath("/dashboard/trainer");

  redirect(`/courses/${newCourse.slug}`);
}

/**
 * Admin: Toggle course publish state.
 * Strictly enforces ADMIN role.
 */
export async function toggleCoursePublish(courseId: string, published: boolean) {
  const admin = await requireRole(["ADMIN"]);

  await db.course.update({
    where: { id: courseId },
    data: { published },
  });

  // Sanitized audit log entry
  await db.auditLog.create({
    data: {
      action: published ? "COURSE_PUBLISHED" : "COURSE_UNPUBLISHED",
      entity: "Course",
      entityId: courseId,
      userId: admin.id,
    },
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/courses");
}

/**
 * Admin: Change user role in database.
 * Strictly enforces ADMIN role.
 */
export async function updateUserRole(userId: string, newRole: string) {
  const admin = await requireRole(["ADMIN"]);

  // Prevent admin from removing their own admin role
  if (userId === admin.id && newRole !== "ADMIN") {
    throw new Error("Safety violation: Administrators cannot demote their own account.");
  }

  const role = newRole.toUpperCase();
  if (!["STUDENT", "TRAINER", "ADMIN"].includes(role)) {
    throw new Error("Invalid role requested.");
  }

  const targetUser = await db.user.findUnique({
    where: { id: userId },
    select: { role: true, email: true },
  });

  await db.user.update({
    where: { id: userId },
    data: { role },
  });

  // Sanitized audit log entry (NO secrets or passwords)
  await db.auditLog.create({
    data: {
      action: "USER_ROLE_UPDATED",
      entity: "User",
      entityId: userId,
      details: JSON.stringify({
        targetEmail: targetUser?.email,
        previousRole: targetUser?.role,
        updatedRole: role,
      }),
      userId: admin.id,
    },
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/admin/users");
}

/**
 * Admin: Assign Trainer to Course.
 * Strictly enforces ADMIN role.
 */
export async function assignCourseInstructorAction(courseId: string, instructorId: string) {
  await requireRole(["ADMIN"]);

  const instructor = await db.user.findUnique({
    where: { id: instructorId },
  });

  if (!instructor || (instructor.role !== "TRAINER" && instructor.role !== "ADMIN")) {
    throw new Error("Target user is not an approved faculty trainer.");
  }

  await db.course.update({
    where: { id: courseId },
    data: { instructorId },
  });

  revalidatePath("/dashboard/admin/courses");
  revalidatePath("/dashboard/trainer");
  revalidatePath("/courses");
}

/**
 * Admin or Assigned Trainer: Update Course Metadata.
 * Strictly verifies ADMIN role or matching instructor ownership.
 */
export async function updateCourseDetailsAction(courseId: string, formData: FormData) {
  const user = await requireRole(["ADMIN", "TRAINER"]);

  const course = await db.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    throw new Error("Course not found.");
  }

  // Strict ownership check for trainers
  if (user.role === "TRAINER" && course.instructorId !== user.id) {
    throw new Error("Unauthorized: Trainers can only edit their own authored courses.");
  }

  const title = (formData.get("title") as string)?.trim();
  const subtitle = (formData.get("subtitle") as string)?.trim() || null;
  const description = (formData.get("description") as string)?.trim();
  const rawLevel = ((formData.get("level") as string) || course.level).toUpperCase();
  const level = ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(rawLevel)
    ? rawLevel
    : course.level;
  const learningType = normalizeLearningType(
    (formData.get("learningType") as string) || course.learningType,
    normalizeLearningType(course.learningType)
  );
  const parsedPrice = parseFloat(formData.get("price") as string);
  const price =
    Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : course.price;
  const categoryId = (formData.get("categoryId") as string) || course.categoryId;

  if (!title || !description) {
    return;
  }

  await db.course.update({
    where: { id: courseId },
    data: {
      title,
      subtitle,
      description,
      level,
      learningType,
      price,
      categoryId,
    },
  });

  revalidatePath("/dashboard/admin/courses");
  revalidatePath("/dashboard/trainer/courses");
  revalidatePath(`/courses/${course.slug}`);
}
