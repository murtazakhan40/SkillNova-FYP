"use server";

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { isTrainerApproved } from "@/lib/trainer-approval";
import {
  isValidProjectMagicBytes,
  sanitizeProjectDisplayName,
  validateProjectFile,
} from "@/lib/class7-projects";

const PROJECTS_ROOT = path.resolve(process.cwd(), "private_uploads", "school_projects");

export async function uploadSchoolProjectAction(formData: FormData) {
  const user = await requireAuth();

  const title = String(formData.get("title") || "").trim();
  const subjectName = String(formData.get("subjectName") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const classGrade = Math.max(1, Math.min(12, parseInt(String(formData.get("classGrade") || "7"), 10) || 7));
  const file = formData.get("file");

  if (title.length < 3 || title.length > 120) {
    return { success: false, error: "Project title must be between 3 and 120 characters." };
  }
  if (!subjectName) {
    return { success: false, error: "Please choose a subject." };
  }
  if (!(file instanceof File)) {
    return { success: false, error: "Please attach a project file." };
  }

  const check = validateProjectFile(file.name, file.size);
  if (!check.valid || !check.extension) {
    return { success: false, error: check.error || "Invalid project file." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isValidProjectMagicBytes(buffer, check.extension)) {
    return {
      success: false,
      error: "File content does not match its extension. Please upload a valid PDF, image, DOC, or DOCX file.",
    };
  }

  fs.mkdirSync(PROJECTS_ROOT, { recursive: true });
  const storedName = `${crypto.randomUUID()}${check.extension}`;
  const fullPath = path.resolve(PROJECTS_ROOT, storedName);
  if (!fullPath.startsWith(PROJECTS_ROOT + path.sep)) {
    return { success: false, error: "Invalid storage path." };
  }

  fs.writeFileSync(fullPath, buffer);

  await db.schoolProjectSubmission.create({
    data: {
      studentId: user.id,
      subjectName,
      classGrade,
      title,
      description: description || null,
      fileUrl: storedName,
      fileName: sanitizeProjectDisplayName(file.name),
      fileSize: buffer.length,
      fileMime: file.type || "application/octet-stream",
      status: "SUBMITTED",
    },
  });

  revalidatePath(`/school-education/class-${classGrade}`);
  return { success: true };
}

export async function reviewSchoolProjectAction(input: {
  submissionId: string;
  status: "FEEDBACK_GIVEN" | "RESUBMIT_REQUESTED";
  teacherFeedback: string;
  score?: number | null;
}) {
  const reviewer = await requireRole(["TRAINER", "ADMIN"]);
  if (reviewer.role === "TRAINER") {
    const dbReviewer = await db.user.findUnique({
      where: { id: reviewer.id },
      select: { role: true, trainerApprovalStatus: true },
    });
    if (!dbReviewer || !isTrainerApproved(dbReviewer.role, dbReviewer.trainerApprovalStatus)) {
      return { success: false, error: "Your trainer account must be approved by an admin before reviewing projects." };
    }
  }

  const feedback = (input.teacherFeedback || "").trim();
  if (feedback.length < 5) {
    return { success: false, error: "Please write helpful teacher feedback (at least 5 characters)." };
  }

  const scoreVal =
    typeof input.score === "number" && Number.isFinite(input.score)
      ? Math.max(0, Math.min(100, Math.round(input.score)))
      : null;

  const existing = await db.schoolProjectSubmission.findUnique({
    where: { id: input.submissionId },
  });
  if (!existing) {
    return { success: false, error: "Project submission not found." };
  }

  await db.schoolProjectSubmission.update({
    where: { id: existing.id },
    data: {
      status: input.status,
      teacherFeedback: feedback,
      score: scoreVal,
      reviewedById: reviewer.id,
      reviewedAt: new Date(),
    },
  });

  await db.notification.create({
    data: {
      userId: existing.studentId,
      title: `Teacher Feedback on "${existing.title}"`,
      message:
        input.status === "RESUBMIT_REQUESTED"
          ? `Your teacher requested an update on your ${existing.subjectName} project.`
          : `Your ${existing.subjectName} project has been reviewed${scoreVal !== null ? ` (${scoreVal}/100)` : ""}.`,
      type: "INFO",
    },
  });

  revalidatePath(`/school-education/class-${existing.classGrade}`);
  return { success: true };
}
