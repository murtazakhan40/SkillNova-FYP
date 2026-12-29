"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { validatePastPaperInput } from "@/lib/past-papers";

export async function createPastPaperAction(formData: FormData) {
  const admin = await requireRole(["ADMIN"]);

  const subjectId = String(formData.get("subjectId") || "").trim();
  const classGrade = Math.max(9, Math.min(12, parseInt(String(formData.get("classGrade") || "10"), 10) || 10));
  const boardName = String(formData.get("boardName") || "").trim();
  const year = parseInt(String(formData.get("year") || ""), 10);
  const title = String(formData.get("title") || "").trim();
  const fileUrl = String(formData.get("fileUrl") || "").trim();
  const permissionConfirmed = formData.get("permissionConfirmed") === "on" || formData.get("permissionConfirmed") === "true";
  const permissionSource = String(formData.get("permissionSource") || "").trim();

  if (!subjectId) {
    return { success: false, error: "Please select a subject." };
  }

  const check = validatePastPaperInput({
    title,
    boardName,
    year,
    fileUrl,
    permissionConfirmed,
    permissionSource,
  });
  if (!check.valid) {
    return { success: false, error: check.error };
  }

  const subject = await db.schoolSubject.findUnique({ where: { id: subjectId } });
  if (!subject) {
    return { success: false, error: "Selected subject not found." };
  }

  const created = await db.pastPaper.create({
    data: {
      subjectId: subject.id,
      classGrade,
      boardName,
      year,
      title,
      fileUrl,
      fileName: `${title.replace(/[^a-zA-Z0-9._ -]/g, "_")}.pdf`,
      permissionConfirmed: true,
      permissionSource,
      isActive: true,
    },
  });

  await db.auditLog.create({
    data: {
      action: "PAST_PAPER_ADDED",
      entity: "PastPaper",
      entityId: created.id,
      userId: admin.id,
      details: JSON.stringify({ classGrade, subject: subject.name, year, permissionSource }),
    },
  });

  revalidatePath(`/school-education/class-${classGrade}`);
  return { success: true };
}

export async function togglePastPaperActiveAction(paperId: string, isActive: boolean) {
  const admin = await requireRole(["ADMIN"]);
  const updated = await db.pastPaper.update({
    where: { id: paperId },
    data: { isActive },
  });

  await db.auditLog.create({
    data: {
      action: isActive ? "PAST_PAPER_ENABLED" : "PAST_PAPER_DISABLED",
      entity: "PastPaper",
      entityId: updated.id,
      userId: admin.id,
      details: JSON.stringify({ classGrade: updated.classGrade }),
    },
  });

  revalidatePath(`/school-education/class-${updated.classGrade}`);
  return { success: true };
}
