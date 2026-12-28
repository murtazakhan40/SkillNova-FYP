"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  BoardSchema,
  SchoolClassSchema,
  SchoolSubjectSchema,
  StudyGroupSchema,
  normalizeCode,
} from "@/lib/school-education";

export interface SchoolActionResult {
  success: boolean;
  error?: string;
}

function handlePrismaError(err: unknown, label: string): SchoolActionResult {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return { success: false, error: `A ${label} with that name or code already exists.` };
  }
  console.error(`${label} error:`, err);
  return { success: false, error: `Unable to save ${label}. Please try again.` };
}

function revalidateSchool() {
  revalidatePath("/school-education");
  revalidatePath("/dashboard/admin/school");
}

// ===== BOARDS =====
export async function createBoardAction(formData: FormData): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = BoardSchema.safeParse({
    name: formData.get("name")?.toString() || "",
    code: formData.get("code")?.toString() || "",
    province: formData.get("province")?.toString() || "Federal",
    order: formData.get("order")?.toString() || "0",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  try {
    await db.educationBoard.create({
      data: { ...parsed.data, code: normalizeCode(parsed.data.code) },
    });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "board");
  }
}

export async function deleteBoardAction(id: string): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  try {
    await db.educationBoard.delete({ where: { id } });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "board");
  }
}

// ===== CLASSES =====
export async function createSchoolClassAction(formData: FormData): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = SchoolClassSchema.safeParse({
    grade: formData.get("grade")?.toString() || "",
    name: formData.get("name")?.toString() || "",
    level: formData.get("level")?.toString() || "PRIMARY",
    order: formData.get("order")?.toString() || "0",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  try {
    await db.schoolClass.create({ data: parsed.data });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "class");
  }
}

export async function deleteSchoolClassAction(id: string): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  try {
    await db.schoolClass.delete({ where: { id } });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "class");
  }
}

// ===== STUDY GROUPS =====
export async function createStudyGroupAction(formData: FormData): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = StudyGroupSchema.safeParse({
    name: formData.get("name")?.toString() || "",
    code: formData.get("code")?.toString() || "",
    level: formData.get("level")?.toString() || "MATRIC",
    description: formData.get("description")?.toString() || "",
    order: formData.get("order")?.toString() || "0",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  try {
    await db.studyGroup.create({
      data: {
        ...parsed.data,
        code: normalizeCode(parsed.data.code),
        description: parsed.data.description || null,
      },
    });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "study group");
  }
}

export async function deleteStudyGroupAction(id: string): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  try {
    await db.studyGroup.delete({ where: { id } });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "study group");
  }
}

// ===== SUBJECTS =====
export async function createSchoolSubjectAction(formData: FormData): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = SchoolSubjectSchema.safeParse({
    name: formData.get("name")?.toString() || "",
    code: formData.get("code")?.toString() || "",
    classId: formData.get("classId")?.toString() || "",
    groupId: formData.get("groupId")?.toString() || "",
    boardId: formData.get("boardId")?.toString() || "",
    isCompulsory: formData.get("isCompulsory") === "true" || formData.get("isCompulsory") === "on",
    description: formData.get("description")?.toString() || "",
    order: formData.get("order")?.toString() || "0",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  try {
    await db.schoolSubject.create({
      data: {
        name: parsed.data.name,
        code: normalizeCode(parsed.data.code),
        classId: parsed.data.classId,
        groupId: parsed.data.groupId || null,
        boardId: parsed.data.boardId || null,
        isCompulsory: parsed.data.isCompulsory,
        description: parsed.data.description || null,
        order: parsed.data.order,
      },
    });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "subject");
  }
}

export async function deleteSchoolSubjectAction(id: string): Promise<SchoolActionResult> {
  await requireRole(["ADMIN"]);
  try {
    await db.schoolSubject.delete({ where: { id } });
    revalidateSchool();
    return { success: true };
  } catch (err) {
    return handlePrismaError(err, "subject");
  }
}
