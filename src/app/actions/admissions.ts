"use server";

import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  ADMISSION_UPLOAD_DIR,
  ALLOWED_ADMISSION_EXTENSIONS,
  ALLOWED_ADMISSION_MIME_TYPES,
  AdmissionApplicationSchema,
  AdmissionReviewSchema,
  MAX_ADMISSION_FILE_SIZE,
  generateApplicationCode,
  getExtensionFromMime,
  hasValidMagicBytes,
  isAdmissionRequired,
  normalizeCnicOrBForm,
  sanitizeAdmissionFileName,
} from "@/lib/admissions";
import { createNotification } from "@/lib/notifications";

export interface AdmissionActionResult {
  success: boolean;
  error?: string;
  applicationCode?: string;
  applicationId?: string;
}

async function savePrivateDocument(file: File): Promise<{
  storedKey: string;
  originalName: string;
  size: number;
  mime: string;
}> {
  if (file.size <= 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (file.size > MAX_ADMISSION_FILE_SIZE) {
    throw new Error("Each uploaded document must be 5 MB or smaller.");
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
    throw new Error("Invalid file extension. Allowed: .pdf, .jpg, .jpeg, .png, .webp.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasValidMagicBytes(buffer, mime)) {
    throw new Error("Uploaded file content does not match its declared file type.");
  }

  await fs.mkdir(ADMISSION_UPLOAD_DIR, { recursive: true });

  const safeExt = getExtensionFromMime(mime);
  const storedKey = `${crypto.randomUUID()}${safeExt}`;
  const fullPath = path.resolve(ADMISSION_UPLOAD_DIR, storedKey);

  if (!fullPath.startsWith(ADMISSION_UPLOAD_DIR + path.sep)) {
    throw new Error("Invalid upload destination.");
  }

  await fs.writeFile(fullPath, buffer);

  return {
    storedKey,
    originalName: sanitizeAdmissionFileName(file.name),
    size: buffer.length,
    mime,
  };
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
 * Student submits an online admission application for an ONLINE or PRACTICAL course.
 * Stores CNIC/B-Form and academic documents strictly outside `/public`.
 * Reuses and persists under-18 guardian consent on the student's User record.
 */
export async function submitAdmissionApplicationAction(
  formData: FormData
): Promise<AdmissionActionResult> {
  const user = await requireAuth();

  const parsed = AdmissionApplicationSchema.safeParse({
    courseId: formData.get("courseId")?.toString() || "",
    fullName: formData.get("fullName")?.toString() || "",
    phone: formData.get("phone")?.toString() || "",
    idType: formData.get("idType")?.toString() || "CNIC",
    idNumber: formData.get("idNumber")?.toString() || "",
    city: formData.get("city")?.toString() || "",
    educationLevel: formData.get("educationLevel")?.toString() || "",
    motivation: formData.get("motivation")?.toString() || "",
    age: formData.get("age")?.toString() || "",
    parentName: formData.get("parentName")?.toString() || "",
    parentEmail: formData.get("parentEmail")?.toString() || "",
    parentPhone: formData.get("parentPhone")?.toString() || "",
    parentRelationship: formData.get("parentRelationship")?.toString() || "",
    parentConsentGiven: formData.get("parentConsentGiven") === "true" || formData.get("parentConsentGiven") === "on",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check all required fields.",
    };
  }

  const data = parsed.data;
  const normalizedId = normalizeCnicOrBForm(data.idNumber);
  if (!normalizedId) {
    return {
      success: false,
      error: "Please enter a valid 13-digit CNIC or B-Form number.",
    };
  }

  const course = await db.course.findUnique({
    where: { id: data.courseId },
    select: { id: true, title: true, slug: true, learningType: true, published: true },
  });

  if (!course || !course.published) {
    return { success: false, error: "Selected course was not found." };
  }

  if (!isAdmissionRequired(course.learningType)) {
    return {
      success: false,
      error: "Recorded courses allow direct enrollment and do not require an admission application.",
    };
  }

  const existingActive = await db.admissionApplication.findFirst({
    where: {
      userId: user.id,
      courseId: course.id,
      status: { in: ["PENDING", "APPROVED"] },
    },
    select: { id: true, status: true },
  });

  if (existingActive) {
    return {
      success: false,
      error:
        existingActive.status === "APPROVED"
          ? "Your admission for this course is already approved."
          : "You already have a pending application for this course.",
    };
  }

  const idDocRaw = formData.get("idDocument");
  if (!(idDocRaw instanceof File) || idDocRaw.size === 0) {
    return {
      success: false,
      error: "Please upload a clear scan or photo of your CNIC or B-Form (PDF/JPG/PNG/WebP, max 5 MB).",
    };
  }

  const academicDocRaw = formData.get("academicDocument");
  const hasAcademicDoc = academicDocRaw instanceof File && academicDocRaw.size > 0;

  let savedIdDoc: Awaited<ReturnType<typeof savePrivateDocument>>;
  let savedAcademicDoc: Awaited<ReturnType<typeof savePrivateDocument>> | null = null;

  try {
    savedIdDoc = await savePrivateDocument(idDocRaw);
    if (hasAcademicDoc) {
      savedAcademicDoc = await savePrivateDocument(academicDocRaw);
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Document upload failed.",
    };
  }

  const isMinor = data.age < 18;
  const applicationCode = generateApplicationCode();
  const consentTimestamp = isMinor && data.parentConsentGiven ? new Date() : null;

  try {
    const application = await db.$transaction(async (tx) => {
      // Reuse & persist guardian consent fields on the User record
      await tx.user.update({
        where: { id: user.id },
        data: {
          phone: data.phone,
          age: data.age,
          ...(isMinor
            ? {
                parentName: sanitizeText(data.parentName),
                parentEmail: data.parentEmail?.trim().toLowerCase() || null,
                parentPhone: sanitizeText(data.parentPhone),
                parentRelationship: sanitizeText(data.parentRelationship) || "Guardian",
                parentConsentGiven: true,
                parentConsentAt: consentTimestamp,
              }
            : {}),
        },
      });

      const created = await tx.admissionApplication.create({
        data: {
          applicationCode,
          userId: user.id,
          courseId: course.id,
          learningType: course.learningType,
          status: "PENDING",
          fullName: sanitizeText(data.fullName),
          phone: sanitizeText(data.phone),
          idType: data.idType,
          idNumber: normalizedId,
          city: sanitizeText(data.city),
          educationLevel: sanitizeText(data.educationLevel),
          motivation: sanitizeText(data.motivation) || null,
          age: data.age,
          isMinor,
          parentName: isMinor ? sanitizeText(data.parentName) : null,
          parentEmail: isMinor ? data.parentEmail?.trim().toLowerCase() || null : null,
          parentPhone: isMinor ? sanitizeText(data.parentPhone) : null,
          parentRelationship: isMinor ? sanitizeText(data.parentRelationship) || "Guardian" : null,
          parentConsentGiven: isMinor ? true : false,
          parentConsentAt: consentTimestamp,
          idDocumentUrl: savedIdDoc.storedKey,
          idDocumentName: savedIdDoc.originalName,
          idDocumentSize: savedIdDoc.size,
          idDocumentMime: savedIdDoc.mime,
          academicDocumentUrl: savedAcademicDoc?.storedKey || null,
          academicDocumentName: savedAcademicDoc?.originalName || null,
          academicDocumentSize: savedAcademicDoc?.size || null,
          academicDocumentMime: savedAcademicDoc?.mime || null,
        },
      });

      await tx.auditLog.create({
        data: {
          action: "ADMISSION_SUBMITTED",
          entity: "AdmissionApplication",
          entityId: created.id,
          userId: user.id,
          details: JSON.stringify({
            applicationCode: created.applicationCode,
            courseId: course.id,
            learningType: course.learningType,
            isMinor,
          }),
        },
      });

      return created;
    });

    // Notify student
    await createNotification(user.id, {
      type: "ENROLLMENT",
      title: "Admission Application Submitted",
      message: `Your application ${application.applicationCode} for "${course.title}" is pending admin review.`,
      link: "/dashboard/student/admissions",
    });

    // Notify admins
    const admins = await db.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true },
    });
    await Promise.all(
      admins.map((admin) =>
        createNotification(admin.id, {
          type: "ENROLLMENT",
          title: "New Admission Application",
          message: `${data.fullName} submitted ${application.applicationCode} for "${course.title}" (${course.learningType}).`,
          link: "/dashboard/admin/admissions",
        })
      )
    );

    revalidatePath("/dashboard/student/admissions");
    revalidatePath("/dashboard/admin/admissions");
    revalidatePath(`/courses/${course.slug}`);

    return {
      success: true,
      applicationCode: application.applicationCode,
      applicationId: application.id,
    };
  } catch (error) {
    console.error("Failed to create admission application:", error instanceof Error ? error.message : "Unknown error");
    // Clean up orphaned files
    await Promise.allSettled([
      fs.unlink(path.resolve(ADMISSION_UPLOAD_DIR, savedIdDoc.storedKey)),
      savedAcademicDoc
        ? fs.unlink(path.resolve(ADMISSION_UPLOAD_DIR, savedAcademicDoc.storedKey))
        : Promise.resolve(),
    ]);
    return {
      success: false,
      error: "Unable to submit your application right now. Please try again.",
    };
  }
}

/**
 * Admin approves or rejects an admission application.
 * Approval automatically activates Enrollment in the course inside a transaction.
 */
export async function reviewAdmissionApplicationAction(
  formData: FormData
): Promise<AdmissionActionResult> {
  const admin = await requireRole(["ADMIN"]);

  const parsed = AdmissionReviewSchema.safeParse({
    applicationId: formData.get("applicationId")?.toString() || "",
    decision: formData.get("decision")?.toString() || "",
    adminNote: formData.get("adminNote")?.toString() || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid review request.",
    };
  }

  const { applicationId, decision, adminNote } = parsed.data;
  const cleanNote = sanitizeText(adminNote);

  const existing = await db.admissionApplication.findUnique({
    where: { id: applicationId },
    include: {
      course: { select: { id: true, title: true, slug: true } },
    },
  });

  if (!existing) {
    return { success: false, error: "Admission application not found." };
  }

  await db.$transaction(async (tx) => {
    await tx.admissionApplication.update({
      where: { id: applicationId },
      data: {
        status: decision,
        adminNote: cleanNote || null,
        reviewedById: admin.id,
        reviewedAt: new Date(),
      },
    });

    if (decision === "APPROVED") {
      await tx.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: existing.userId,
            courseId: existing.courseId,
          },
        },
        update: {},
        create: {
          userId: existing.userId,
          courseId: existing.courseId,
          progress: 0,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        action: decision === "APPROVED" ? "ADMISSION_APPROVED" : "ADMISSION_REJECTED",
        entity: "AdmissionApplication",
        entityId: existing.id,
        userId: admin.id,
        details: JSON.stringify({
          applicationCode: existing.applicationCode,
          studentId: existing.userId,
          courseId: existing.courseId,
          decision,
        }),
      },
    });
  });

  // Notify student about the decision
  await createNotification(existing.userId, {
    type: "ENROLLMENT",
    title:
      decision === "APPROVED"
        ? "Admission Approved!"
        : "Admission Application Update",
    message:
      decision === "APPROVED"
        ? `Congratulations! Your application ${existing.applicationCode} for "${existing.course.title}" was approved. You are now enrolled.`
        : `Your application ${existing.applicationCode} for "${existing.course.title}" was not approved.${cleanNote ? ` Reason: ${cleanNote}` : ""}`,
    link:
      decision === "APPROVED"
        ? `/courses/${existing.course.slug}`
        : "/dashboard/student/admissions",
  });

  revalidatePath("/dashboard/admin/admissions");
  revalidatePath("/dashboard/student/admissions");
  revalidatePath("/dashboard/student/courses");
  revalidatePath(`/courses/${existing.course.slug}`);

  return {
    success: true,
    applicationCode: existing.applicationCode,
    applicationId: existing.id,
  };
}
