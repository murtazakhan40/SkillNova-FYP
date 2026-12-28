"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  CreateBatchSchema,
  CreateExamResultSchema,
  CreateHomeworkSchema,
  CreateTimetableSlotSchema,
  calculateGrade,
  calculatePercentage,
} from "@/lib/school-academics";

export interface AcademicActionResult {
  success: boolean;
  error?: string;
}

/**
 * Ensures callers with role TRAINER are explicitly APPROVED by an admin
 * before mutating school batches, timetables, homework, or exam results.
 */
async function requireApprovedTrainerOrAdmin() {
  const user = await requireRole(["ADMIN", "TRAINER"]);
  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      throw new Error("Your trainer account must be approved by an admin before managing classes or exam results.");
    }
  }
  return user;
}

function revalidateAll() {
  revalidatePath("/dashboard/admin/school-batches");
  revalidatePath("/dashboard/student/school-portal");
  revalidatePath("/dashboard/student/primary");
}

export async function createClassBatchAction(formData: FormData): Promise<AcademicActionResult> {
  try {
    await requireApprovedTrainerOrAdmin();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Access Denied." };
  }
  const parsed = CreateBatchSchema.safeParse({
    name: formData.get("name")?.toString() || "",
    classId: formData.get("classId")?.toString() || "",
    groupName: formData.get("groupName")?.toString() || "",
    medium: formData.get("medium")?.toString() || "ENGLISH",
    timing: formData.get("timing")?.toString() || "",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  await db.classBatch.create({
    data: { ...parsed.data, groupName: parsed.data.groupName || null },
  });
  revalidateAll();
  return { success: true };
}

export async function createTimetableSlotAction(formData: FormData): Promise<AcademicActionResult> {
  try {
    await requireApprovedTrainerOrAdmin();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Access Denied." };
  }
  const parsed = CreateTimetableSlotSchema.safeParse({
    batchId: formData.get("batchId")?.toString() || "",
    dayOfWeek: formData.get("dayOfWeek")?.toString() || "Monday",
    startTime: formData.get("startTime")?.toString() || "",
    endTime: formData.get("endTime")?.toString() || "",
    subjectName: formData.get("subjectName")?.toString() || "",
    teacherName: formData.get("teacherName")?.toString() || "",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  await db.batchTimetableSlot.create({ data: parsed.data });
  revalidateAll();
  return { success: true };
}

export async function createSchoolHomeworkAction(formData: FormData): Promise<AcademicActionResult> {
  try {
    await requireApprovedTrainerOrAdmin();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Access Denied." };
  }
  const parsed = CreateHomeworkSchema.safeParse({
    batchId: formData.get("batchId")?.toString() || "",
    subjectName: formData.get("subjectName")?.toString() || "",
    title: formData.get("title")?.toString() || "",
    instructions: formData.get("instructions")?.toString() || "",
    dueDate: formData.get("dueDate")?.toString() || "",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const dueDate = new Date(parsed.data.dueDate);
  if (Number.isNaN(dueDate.getTime())) return { success: false, error: "Invalid due date." };
  await db.schoolHomework.create({
    data: {
      batchId: parsed.data.batchId,
      subjectName: parsed.data.subjectName,
      title: parsed.data.title,
      instructions: parsed.data.instructions,
      dueDate,
    },
  });
  revalidateAll();
  return { success: true };
}

export async function createSchoolExamResultAction(formData: FormData): Promise<AcademicActionResult> {
  try {
    await requireApprovedTrainerOrAdmin();
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Access Denied." };
  }
  const parsed = CreateExamResultSchema.safeParse({
    studentEmail: formData.get("studentEmail")?.toString() || "",
    studentName: formData.get("studentName")?.toString() || "",
    className: formData.get("className")?.toString() || "",
    subjectName: formData.get("subjectName")?.toString() || "",
    examType: formData.get("examType")?.toString() || "CHAPTER_TEST",
    title: formData.get("title")?.toString() || "",
    marksObtained: formData.get("marksObtained")?.toString() || "0",
    totalMarks: formData.get("totalMarks")?.toString() || "100",
    remarks: formData.get("remarks")?.toString() || "",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const pct = calculatePercentage(parsed.data.marksObtained, parsed.data.totalMarks);
  const grade = calculateGrade(pct);
  await db.schoolExamResult.create({
    data: {
      studentEmail: parsed.data.studentEmail,
      studentName: parsed.data.studentName,
      className: parsed.data.className,
      subjectName: parsed.data.subjectName,
      examType: parsed.data.examType,
      title: parsed.data.title,
      marksObtained: parsed.data.marksObtained,
      totalMarks: parsed.data.totalMarks,
      grade,
      remarks: parsed.data.remarks || null,
    },
  });
  revalidateAll();
  return { success: true };
}
