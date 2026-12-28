"use server";

import { revalidatePath } from "next/cache";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  CreateLiveClassSchema,
  MarkAttendanceSchema,
  isValidMeetingUrl,
} from "@/lib/live-classes";
import { createNotification } from "@/lib/notifications";

export interface LiveClassActionResult {
  success: boolean;
  error?: string;
  sessionId?: string;
  meetingUrl?: string;
}

function sanitizeText(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

/**
 * Trainer (course owner) or Admin creates a live class session.
 * Automatically sends in-app notifications to all enrolled/approved students.
 */
export async function createLiveClassAction(
  formData: FormData
): Promise<LiveClassActionResult> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      return {
        success: false,
        error: "Your trainer account is awaiting admin approval. You cannot schedule live classes yet.",
      };
    }
  }

  const parsed = CreateLiveClassSchema.safeParse({
    courseId: formData.get("courseId")?.toString() || "",
    title: formData.get("title")?.toString() || "",
    description: formData.get("description")?.toString() || "",
    platform: formData.get("platform")?.toString() || "ZOOM",
    meetingUrl: formData.get("meetingUrl")?.toString() || "",
    date: formData.get("date")?.toString() || "",
    time: formData.get("time")?.toString() || "",
    durationMins: formData.get("durationMins")?.toString() || "60",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check all required fields.",
    };
  }

  const data = parsed.data;
  const scheduledAt = new Date(`${data.date}T${data.time}`);

  const course = await db.course.findUnique({
    where: { id: data.courseId },
    select: { id: true, title: true, slug: true, instructorId: true },
  });

  if (!course) {
    return { success: false, error: "Course not found." };
  }

  if (user.role !== "ADMIN" && course.instructorId !== user.id) {
    return {
      success: false,
      error: "Access Denied: You can only schedule live classes for your own courses.",
    };
  }

  const session = await db.liveClassSession.create({
    data: {
      courseId: course.id,
      instructorId: user.id,
      title: sanitizeText(data.title),
      description: sanitizeText(data.description) || null,
      platform: data.platform,
      meetingUrl: data.meetingUrl.trim(),
      scheduledAt,
      durationMins: data.durationMins,
      status: "SCHEDULED",
    },
  });

  // Notify all approved / enrolled students inside the site
  const enrollments = await db.enrollment.findMany({
    where: { courseId: course.id },
    select: { userId: true },
  });

  const whenLabel = scheduledAt.toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const platformLabel = data.platform === "ZOOM" ? "Zoom" : "Google Meet";

  await Promise.all(
    enrollments.map((enr) =>
      createNotification(enr.userId, {
        type: "ACADEMIC",
        title: "New Live Class Scheduled",
        message: `"${session.title}" for ${course.title} on ${whenLabel} via ${platformLabel}.`,
        link: "/dashboard/student/live-classes",
      })
    )
  );

  await db.auditLog.create({
    data: {
      action: "LIVE_CLASS_CREATED",
      entity: "LiveClassSession",
      entityId: session.id,
      userId: user.id,
      details: JSON.stringify({
        courseId: course.id,
        platform: session.platform,
        scheduledAt: session.scheduledAt.toISOString(),
        notifiedStudents: enrollments.length,
      }),
    },
  });

  revalidatePath("/dashboard/trainer/live-classes");
  revalidatePath("/dashboard/student/live-classes");
  return { success: true, sessionId: session.id };
}

/**
 * Trainer (owner) or Admin updates a session status (SCHEDULED, LIVE, COMPLETED, CANCELLED).
 */
export async function updateLiveClassStatusAction(
  sessionId: string,
  status: "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED"
): Promise<LiveClassActionResult> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      return {
        success: false,
        error: "Your trainer account is awaiting admin approval. You cannot schedule live classes yet.",
      };
    }
  }

  const existing = await db.liveClassSession.findUnique({
    where: { id: sessionId },
    include: { course: { select: { id: true, title: true, instructorId: true } } },
  });

  if (!existing) {
    return { success: false, error: "Live class session not found." };
  }

  if (user.role !== "ADMIN" && existing.course.instructorId !== user.id) {
    return { success: false, error: "Access Denied." };
  }

  await db.liveClassSession.update({
    where: { id: sessionId },
    data: { status },
  });

  if (status === "LIVE" || status === "CANCELLED") {
    const enrollments = await db.enrollment.findMany({
      where: { courseId: existing.courseId },
      select: { userId: true },
    });

    await Promise.all(
      enrollments.map((enr) =>
        createNotification(enr.userId, {
          type: "ACADEMIC",
          title:
            status === "LIVE"
              ? "Live Class Starting Now!"
              : "Live Class Cancelled",
          message:
            status === "LIVE"
              ? `"${existing.title}" (${existing.course.title}) is live now. Click to join!`
              : `"${existing.title}" (${existing.course.title}) has been cancelled.`,
          link: "/dashboard/student/live-classes",
        })
      )
    );
  }

  revalidatePath("/dashboard/trainer/live-classes");
  revalidatePath("/dashboard/student/live-classes");
  return { success: true, sessionId };
}

/**
 * Trainer (owner) or Admin deletes a scheduled live class session.
 */
export async function deleteLiveClassAction(
  sessionId: string
): Promise<LiveClassActionResult> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      return {
        success: false,
        error: "Your trainer account is awaiting admin approval. You cannot schedule live classes yet.",
      };
    }
  }

  const existing = await db.liveClassSession.findUnique({
    where: { id: sessionId },
    include: { course: { select: { instructorId: true } } },
  });

  if (!existing) {
    return { success: false, error: "Session not found." };
  }

  if (user.role !== "ADMIN" && existing.course.instructorId !== user.id) {
    return { success: false, error: "Access Denied." };
  }

  await db.liveClassSession.delete({ where: { id: sessionId } });

  revalidatePath("/dashboard/trainer/live-classes");
  revalidatePath("/dashboard/student/live-classes");
  return { success: true };
}

/**
 * Approved/enrolled student joins a live class.
 * Verifies enrollment, records attendance (PRESENT or LATE if >10 mins late),
 * and returns the validated Zoom / Google Meet URL.
 */
export async function joinLiveClassAction(
  sessionId: string
): Promise<LiveClassActionResult> {
  const user = await requireAuth();

  const session = await db.liveClassSession.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      courseId: true,
      title: true,
      meetingUrl: true,
      scheduledAt: true,
      durationMins: true,
      status: true,
    },
  });

  if (!session) {
    return { success: false, error: "Live class session not found." };
  }

  if (session.status === "CANCELLED") {
    return { success: false, error: "This live class has been cancelled." };
  }

  if (!isValidMeetingUrl(session.meetingUrl)) {
    return { success: false, error: "Invalid meeting link." };
  }

  // Only approved/enrolled students (or ADMIN) can join and get the link
  if (user.role !== "ADMIN") {
    const enrollment = await db.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: session.courseId,
        },
      },
      select: { id: true },
    });

    if (!enrollment) {
      return {
        success: false,
        error: "Access Denied: Only approved and enrolled students can join this live class.",
      };
    }
  }

  const now = new Date();
  const minsAfterStart = (now.getTime() - session.scheduledAt.getTime()) / 60000;
  const attendanceStatus = minsAfterStart > 10 ? "LATE" : "PRESENT";

  await db.liveAttendance.upsert({
    where: {
      sessionId_userId: {
        sessionId: session.id,
        userId: user.id,
      },
    },
    update: {
      joinedAt: now,
    },
    create: {
      sessionId: session.id,
      userId: user.id,
      status: attendanceStatus,
      joinedAt: now,
      markedBy: "STUDENT_JOIN",
    },
  });

  revalidatePath("/dashboard/student/live-classes");
  revalidatePath("/dashboard/trainer/live-classes");

  return {
    success: true,
    sessionId: session.id,
    meetingUrl: session.meetingUrl,
  };
}

/**
 * Trainer (owner) or Admin marks/updates a student's attendance for a session.
 */
export async function markStudentAttendanceAction(
  formData: FormData
): Promise<LiveClassActionResult> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      return {
        success: false,
        error: "Your trainer account is awaiting admin approval. You cannot schedule live classes yet.",
      };
    }
  }

  const parsed = MarkAttendanceSchema.safeParse({
    sessionId: formData.get("sessionId")?.toString() || "",
    userId: formData.get("userId")?.toString() || "",
    status: formData.get("status")?.toString() || "PRESENT",
    notes: formData.get("notes")?.toString() || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid attendance update.",
    };
  }

  const { sessionId, userId, status, notes } = parsed.data;

  const session = await db.liveClassSession.findUnique({
    where: { id: sessionId },
    include: { course: { select: { instructorId: true } } },
  });

  if (!session) {
    return { success: false, error: "Session not found." };
  }

  if (user.role !== "ADMIN" && session.course.instructorId !== user.id) {
    return { success: false, error: "Access Denied." };
  }

  await db.liveAttendance.upsert({
    where: {
      sessionId_userId: {
        sessionId,
        userId,
      },
    },
    update: {
      status,
      markedBy: user.role === "ADMIN" ? "ADMIN" : "TRAINER",
      notes: sanitizeText(notes) || null,
    },
    create: {
      sessionId,
      userId,
      status,
      markedBy: user.role === "ADMIN" ? "ADMIN" : "TRAINER",
      notes: sanitizeText(notes) || null,
    },
  });

  revalidatePath("/dashboard/trainer/live-classes");
  revalidatePath("/dashboard/student/live-classes");
  return { success: true, sessionId };
}
