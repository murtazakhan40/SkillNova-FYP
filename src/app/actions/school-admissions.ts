"use server";

import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  ALLOWED_ADMISSION_EXTENSIONS,
  ALLOWED_ADMISSION_MIME_TYPES,
  MAX_ADMISSION_FILE_SIZE,
  getExtensionFromMime,
  hasValidMagicBytes,
  normalizeCnicOrBForm,
  sanitizeAdmissionFileName,
} from "@/lib/admissions";
import {
  SCHOOL_ADMISSION_UPLOAD_DIR,
  SchoolAdmissionReviewSchema,
  SchoolAdmissionSchema,
  generateRollNumber,
  generateSchoolApplicationCode,
} from "@/lib/school-admissions";
import { createNotification } from "@/lib/notifications";

export interface SchoolAdmissionActionResult {
  success: boolean;
  error?: string;
  applicationCode?: string;
  rollNumber?: string | null;
}

async function saveDoc(file: File) {
  if (file.size <= 0 || file.size > MAX_ADMISSION_FILE_SIZE) {
    throw new Error("Each document must be between 1 byte and 5 MB.");
  }
  const mime = (file.type || "").toLowerCase();
  if (
    !ALLOWED_ADMISSION_MIME_TYPES.includes(
      mime as (typeof ALLOWED_ADMISSION_MIME_TYPES)[number]
    )
  ) {
    throw new Error("Only PDF, JPG, PNG, and WebP documents are allowed.");
  }
  const ext = path.extname(file.name || "").toLowerCase();
  if (
    ext &&
    !ALLOWED_ADMISSION_EXTENSIONS.includes(
      ext as (typeof ALLOWED_ADMISSION_EXTENSIONS)[number]
    )
  ) {
    throw new Error("Invalid file extension.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(buffer, mime)) {
    throw new Error("File content does not match declared type.");
  }
  await fs.mkdir(SCHOOL_ADMISSION_UPLOAD_DIR, { recursive: true });
  const key = `${crypto.randomUUID()}${getExtensionFromMime(mime)}`;
  const fullPath = path.resolve(SCHOOL_ADMISSION_UPLOAD_DIR, key);
  if (!fullPath.startsWith(SCHOOL_ADMISSION_UPLOAD_DIR + path.sep)) {
    throw new Error("Invalid storage destination.");
  }
  await fs.writeFile(fullPath, buffer);
  return {
    key,
    name: sanitizeAdmissionFileName(file.name),
    size: buffer.length,
    mime,
  };
}

export async function submitSchoolAdmissionAction(
  formData: FormData
): Promise<SchoolAdmissionActionResult> {
  const user = await requireAuth();

  const subjects = formData
    .getAll("subjects")
    .map((v) => v.toString().trim())
    .filter(Boolean);

  const parsed = SchoolAdmissionSchema.safeParse({
    fullName: formData.get("fullName")?.toString() || "",
    phone: formData.get("phone")?.toString() || "",
    city: formData.get("city")?.toString() || "",
    age: formData.get("age")?.toString() || "",
    idType: formData.get("idType")?.toString() || "B_FORM",
    idNumber: formData.get("idNumber")?.toString() || "",
    medium: formData.get("medium")?.toString() || "ENGLISH",
    classType: formData.get("classType")?.toString() || "ONLINE",
    classId: formData.get("classId")?.toString() || "",
    groupId: formData.get("groupId")?.toString() || "",
    boardId: formData.get("boardId")?.toString() || "",
    previousResult: formData.get("previousResult")?.toString() || "",
    subjects,
    parentName: formData.get("parentName")?.toString() || "",
    parentEmail: formData.get("parentEmail")?.toString() || "",
    parentPhone: formData.get("parentPhone")?.toString() || "",
    parentRelationship: formData.get("parentRelationship")?.toString() || "",
    parentConsentGiven:
      formData.get("parentConsentGiven") === "true" ||
      formData.get("parentConsentGiven") === "on",
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Please check all fields." };
  }

  const data = parsed.data;
  const normalizedId = normalizeCnicOrBForm(data.idNumber);
  if (!normalizedId) {
    return { success: false, error: "Invalid B-Form or CNIC number." };
  }

  // Prevent duplicate active applications for the same student & class
  const existingActive = await db.schoolAdmission.findFirst({
    where: {
      userId: user.id,
      classId: data.classId,
      status: { in: ["PENDING", "APPROVED"] },
    },
    select: { status: true },
  });
  if (existingActive) {
    return {
      success: false,
      error:
        existingActive.status === "APPROVED"
          ? "Your admission for this class is already approved."
          : "You already have a pending admission application for this class.",
    };
  }

  const idFile = formData.get("idDocument");
  if (!(idFile instanceof File) || idFile.size === 0) {
    return { success: false, error: "Please upload your B-Form or CNIC document." };
  }

  const resultFile = formData.get("resultDocument");
  const hasResultDoc = resultFile instanceof File && resultFile.size > 0;

  let savedId: Awaited<ReturnType<typeof saveDoc>>;
  let savedResult: Awaited<ReturnType<typeof saveDoc>> | null = null;

  try {
    savedId = await saveDoc(idFile);
    if (hasResultDoc) savedResult = await saveDoc(resultFile);
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : "Upload failed." };
  }

  const isMinor = data.age < 18;
  const applicationCode = generateSchoolApplicationCode();
  const consentAt = isMinor && data.parentConsentGiven ? new Date() : null;

  try {
    const created = await db.$transaction(async (tx) => {
      if (isMinor) {
        await tx.user.update({
          where: { id: user.id },
          data: {
            age: data.age,
            phone: data.phone,
            parentName: data.parentName || null,
            parentEmail: data.parentEmail || null,
            parentPhone: data.parentPhone || null,
            parentRelationship: data.parentRelationship || "Guardian",
            parentConsentGiven: true,
            parentConsentAt: consentAt,
          },
        });
      }

      return tx.schoolAdmission.create({
        data: {
          applicationCode,
          userId: user.id,
          status: "PENDING",
          fullName: data.fullName,
          phone: data.phone,
          city: data.city,
          age: data.age,
          idType: data.idType,
          idNumber: normalizedId,
          medium: data.medium,
          classType: data.classType,
          classId: data.classId,
          groupId: data.groupId || null,
          boardId: data.boardId,
          selectedSubjectsJson: JSON.stringify(data.subjects),
          previousResult: data.previousResult,
          isMinor,
          parentName: isMinor ? data.parentName || null : null,
          parentEmail: isMinor ? data.parentEmail || null : null,
          parentPhone: isMinor ? data.parentPhone || null : null,
          parentRelationship: isMinor ? data.parentRelationship || "Guardian" : null,
          parentConsentGiven: isMinor,
          parentConsentAt: consentAt,
          idDocumentKey: savedId.key,
          idDocumentName: savedId.name,
          idDocumentSize: savedId.size,
          idDocumentMime: savedId.mime,
          resultDocumentKey: savedResult?.key || null,
          resultDocumentName: savedResult?.name || null,
          resultDocumentSize: savedResult?.size || null,
          resultDocumentMime: savedResult?.mime || null,
        },
      });
    });

    await createNotification(user.id, {
      type: "ENROLLMENT",
      title: "School Admission Submitted",
      message: `Application ${created.applicationCode} submitted and pending admin review.`,
      link: "/dashboard/student/school-admissions",
    });

    const admins = await db.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
    await Promise.all(
      admins.map((a) =>
        createNotification(a.id, {
          type: "ENROLLMENT",
          title: "New Class 1–12 Admission",
          message: `${data.fullName} submitted ${created.applicationCode} for review.`,
          link: "/dashboard/admin/school-admissions",
        })
      )
    );

    revalidatePath("/dashboard/student/school-admissions");
    revalidatePath("/dashboard/admin/school-admissions");
    return { success: true, applicationCode: created.applicationCode };
  } catch (err) {
    await Promise.allSettled([
      fs.unlink(path.resolve(SCHOOL_ADMISSION_UPLOAD_DIR, savedId.key)),
      savedResult ? fs.unlink(path.resolve(SCHOOL_ADMISSION_UPLOAD_DIR, savedResult.key)) : Promise.resolve(),
    ]);
    console.error("submitSchoolAdmissionAction error:", err instanceof Error ? err.message : "Unknown error");
    return { success: false, error: "Unable to submit application right now." };
  }
}

export async function reviewSchoolAdmissionAction(
  formData: FormData
): Promise<SchoolAdmissionActionResult> {
  const admin = await requireRole(["ADMIN"]);

  const parsed = SchoolAdmissionReviewSchema.safeParse({
    admissionId: formData.get("admissionId")?.toString() || "",
    decision: formData.get("decision")?.toString() || "",
    adminNote: formData.get("adminNote")?.toString() || "",
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid review." };
  }

  const existing = await db.schoolAdmission.findUnique({
    where: { id: parsed.data.admissionId },
    include: { schoolClass: { select: { grade: true, name: true } } },
  });

  if (!existing) {
    return { success: false, error: "Application not found." };
  }

  const assignedRollNumber =
    parsed.data.decision === "APPROVED"
      ? existing.rollNumber || generateRollNumber(existing.schoolClass.grade)
      : existing.rollNumber;

  await db.schoolAdmission.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.decision,
      rollNumber: assignedRollNumber,
      adminNote: parsed.data.adminNote || null,
      reviewedById: admin.id,
      reviewedAt: new Date(),
    },
  });

  await db.auditLog.create({
    data: {
      action:
        parsed.data.decision === "APPROVED"
          ? "SCHOOL_ADMISSION_APPROVED"
          : "SCHOOL_ADMISSION_REJECTED",
      entity: "SchoolAdmission",
      entityId: existing.id,
      userId: admin.id,
      details: JSON.stringify({
        applicationCode: existing.applicationCode,
        rollNumber: assignedRollNumber,
        decision: parsed.data.decision,
      }),
    },
  });

  await createNotification(existing.userId, {
    type: "ENROLLMENT",
    title:
      parsed.data.decision === "APPROVED"
        ? `Admission Approved! Roll #: ${assignedRollNumber}`
        : "School Admission Update",
    message:
      parsed.data.decision === "APPROVED"
        ? `Your admission for ${existing.schoolClass.name} is approved! Your Roll Number is ${assignedRollNumber}.`
        : `Your application ${existing.applicationCode} was rejected.${parsed.data.adminNote ? ` Reason: ${parsed.data.adminNote}` : ""}`,
    link: "/dashboard/student/school-admissions",
  });

  revalidatePath("/dashboard/admin/school-admissions");
  revalidatePath("/dashboard/student/school-admissions");
  return {
    success: true,
    applicationCode: existing.applicationCode,
    rollNumber: assignedRollNumber,
  };
}
