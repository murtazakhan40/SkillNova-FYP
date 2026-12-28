"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { LinkParentStudentSchema } from "@/lib/parent-portal";

export async function linkParentToStudentAction(formData: FormData) {
  const admin = await requireRole(["ADMIN"]);

  const parsed = LinkParentStudentSchema.safeParse({
    parentEmail: formData.get("parentEmail")?.toString() || "",
    studentEmail: formData.get("studentEmail")?.toString() || "",
    relationship: formData.get("relationship")?.toString() || "Parent",
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid input." };
  }

  const [parent, student] = await Promise.all([
    db.user.findUnique({ where: { email: parsed.data.parentEmail }, select: { id: true, role: true, name: true } }),
    db.user.findUnique({ where: { email: parsed.data.studentEmail }, select: { id: true, role: true, name: true } }),
  ]);

  if (!parent || parent.role !== "PARENT") {
    return { success: false, error: "Parent account not found (role must be PARENT)." };
  }
  if (!student || student.role !== "STUDENT") {
    return { success: false, error: "Student account not found (role must be STUDENT)." };
  }

  await db.parentStudentLink.upsert({
    where: {
      parentId_studentId: { parentId: parent.id, studentId: student.id },
    },
    update: { relationship: parsed.data.relationship },
    create: {
      parentId: parent.id,
      studentId: student.id,
      relationship: parsed.data.relationship,
    },
  });

  await db.auditLog.create({
    data: {
      action: "PARENT_STUDENT_LINKED",
      entity: "ParentStudentLink",
      entityId: `${parent.id}:${student.id}`,
      userId: admin.id,
      details: JSON.stringify({
        parentId: parent.id,
        studentId: student.id,
        relationship: parsed.data.relationship,
      }),
    },
  });

  revalidatePath("/dashboard/parent");
  revalidatePath("/dashboard/admin/users");
  return { success: true };
}
