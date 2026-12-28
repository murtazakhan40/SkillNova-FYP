"use server";

import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  ALLOWED_RECEIPT_EXTENSIONS,
  ALLOWED_RECEIPT_MIME_TYPES,
  MAX_RECEIPT_FILE_SIZE,
  ManualPaymentReviewSchema,
  ManualPaymentSubmitSchema,
  RECEIPT_UPLOAD_DIR,
  getManualPaymentMethodLabel,
  normalizeTransactionId,
} from "@/lib/manual-payments";
import {
  getExtensionFromMime,
  hasValidMagicBytes,
  sanitizeAdmissionFileName,
} from "@/lib/admissions";
import { createNotification } from "@/lib/notifications";
import { sendParentAcademicReport } from "@/lib/parent-reports";

export interface ManualPaymentResult {
  success: boolean;
  error?: string;
  submissionId?: string;
  transactionId?: string;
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
 * Student submits a JazzCash / Easypaisa / Bank Transfer receipt for admin verification.
 * Strictly blocks duplicate transaction IDs at both application and PostgreSQL UNIQUE levels.
 */
export async function submitManualPaymentAction(
  formData: FormData
): Promise<ManualPaymentResult> {
  const user = await requireAuth();

  const parsed = ManualPaymentSubmitSchema.safeParse({
    orderNumber: formData.get("orderNumber")?.toString() || "",
    method: formData.get("method")?.toString() || "JAZZCASH",
    transactionId: formData.get("transactionId")?.toString() || "",
    senderName: formData.get("senderName")?.toString() || "",
    senderAccount: formData.get("senderAccount")?.toString() || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check all payment details.",
    };
  }

  const normalizedTid = normalizeTransactionId(parsed.data.transactionId);

  const order = await db.order.findUnique({
    where: { orderNumber: parsed.data.orderNumber },
    include: {
      course: { select: { id: true, title: true, slug: true } },
    },
  });

  if (!order || order.userId !== user.id) {
    return { success: false, error: "Order not found or unauthorized." };
  }

  if (order.status === "COMPLETED") {
    return { success: false, error: "This order is already completed and verified." };
  }

  // Application-level duplicate transaction ID check (both ManualPayment and Payment ledger)
  const [dupManual, dupLedger] = await Promise.all([
    db.manualPayment.findUnique({
      where: { transactionId: normalizedTid },
      select: { id: true },
    }),
    db.payment.findUnique({
      where: { providerTxnId: normalizedTid },
      select: { id: true },
    }),
  ]);

  if (dupManual || dupLedger) {
    return {
      success: false,
      error: `Transaction ID "${normalizedTid}" has already been submitted. Duplicate transaction IDs are not allowed.`,
    };
  }

  // Prevent submitting multiple pending receipts for the same order
  const existingPending = await db.manualPayment.findFirst({
    where: { orderId: order.id, status: "PENDING" },
    select: { id: true },
  });

  if (existingPending) {
    return {
      success: false,
      error: "A payment receipt for this order is already pending admin verification.",
    };
  }

  // Validate receipt file
  const receiptRaw = formData.get("receipt");
  if (!(receiptRaw instanceof File) || receiptRaw.size === 0) {
    return {
      success: false,
      error: "Please upload your payment receipt screenshot or PDF (max 5 MB).",
    };
  }

  if (receiptRaw.size > MAX_RECEIPT_FILE_SIZE) {
    return { success: false, error: "Receipt file must be 5 MB or smaller." };
  }

  const mime = (receiptRaw.type || "").toLowerCase();
  if (
    !ALLOWED_RECEIPT_MIME_TYPES.includes(
      mime as (typeof ALLOWED_RECEIPT_MIME_TYPES)[number]
    )
  ) {
    return {
      success: false,
      error: "Only PDF, JPG, PNG, and WebP receipts are accepted.",
    };
  }

  const ext = path.extname(receiptRaw.name || "").toLowerCase();
  if (
    ext &&
    !ALLOWED_RECEIPT_EXTENSIONS.includes(
      ext as (typeof ALLOWED_RECEIPT_EXTENSIONS)[number]
    )
  ) {
    return {
      success: false,
      error: "Invalid file extension. Allowed: .pdf, .jpg, .jpeg, .png, .webp.",
    };
  }

  const buffer = Buffer.from(await receiptRaw.arrayBuffer());
  if (!hasValidMagicBytes(buffer, mime)) {
    return {
      success: false,
      error: "Uploaded receipt content does not match its declared file type.",
    };
  }

  await fs.mkdir(RECEIPT_UPLOAD_DIR, { recursive: true });
  const receiptKey = `${crypto.randomUUID()}${getExtensionFromMime(mime)}`;
  const fullPath = path.resolve(RECEIPT_UPLOAD_DIR, receiptKey);

  if (!fullPath.startsWith(RECEIPT_UPLOAD_DIR + path.sep)) {
    return { success: false, error: "Invalid storage path." };
  }

  await fs.writeFile(fullPath, buffer);

  try {
    const submission = await db.$transaction(async (tx) => {
      const created = await tx.manualPayment.create({
        data: {
          orderId: order.id,
          userId: user.id,
          courseId: order.courseId,
          method: parsed.data.method,
          transactionId: normalizedTid,
          senderName: sanitizeText(parsed.data.senderName),
          senderAccount: sanitizeText(parsed.data.senderAccount) || null,
          amount: order.amount,
          currency: order.currency,
          status: "PENDING",
          receiptKey,
          receiptName: sanitizeAdmissionFileName(receiptRaw.name),
          receiptSize: buffer.length,
          receiptMime: mime,
        },
      });

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "AWAITING_VERIFICATION",
          provider: parsed.data.method,
        },
      });

      await tx.auditLog.create({
        data: {
          action: "MANUAL_PAYMENT_SUBMITTED",
          entity: "ManualPayment",
          entityId: created.id,
          userId: user.id,
          details: JSON.stringify({
            orderNumber: order.orderNumber,
            method: created.method,
            transactionId: normalizedTid,
            amount: order.amount,
          }),
        },
      });

      return created;
    });

    // Notify student
    await createNotification(user.id, {
      type: "ENROLLMENT",
      title: "Payment Receipt Submitted",
      message: `Your ${getManualPaymentMethodLabel(parsed.data.method)} receipt (TID: ${normalizedTid}) for "${order.course.title}" is pending admin verification.`,
      link: `/checkout/${order.course.slug}`,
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
          title: "New Payment Receipt to Verify",
          message: `${user.name} submitted ${getManualPaymentMethodLabel(parsed.data.method)} TID ${normalizedTid} (PKR ${order.amount}) for "${order.course.title}".`,
          link: "/dashboard/admin/payments",
        })
      )
    );

    revalidatePath(`/checkout/${order.course.slug}`);
    revalidatePath("/dashboard/admin/payments");

    return {
      success: true,
      submissionId: submission.id,
      transactionId: normalizedTid,
    };
  } catch (err) {
    // Clean up orphaned receipt file
    await fs.unlink(fullPath).catch(() => {});

    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return {
        success: false,
        error: `Transaction ID "${normalizedTid}" has already been used. Duplicate transaction IDs are blocked.`,
      };
    }
    console.error("submitManualPaymentAction error:", err instanceof Error ? err.message : "Unknown error");
    return {
      success: false,
      error: "Unable to submit payment receipt right now. Please try again.",
    };
  }
}

/**
 * Admin verifies or rejects a submitted manual payment receipt.
 * Only when VERIFIED does the course unlock (Order COMPLETED + Payment ledger + Enrollment).
 */
export async function reviewManualPaymentAction(
  formData: FormData
): Promise<ManualPaymentResult> {
  const admin = await requireRole(["ADMIN"]);

  const parsed = ManualPaymentReviewSchema.safeParse({
    submissionId: formData.get("submissionId")?.toString() || "",
    decision: formData.get("decision")?.toString() || "",
    adminNote: formData.get("adminNote")?.toString() || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid review request.",
    };
  }

  const { submissionId, decision, adminNote } = parsed.data;
  const cleanNote = sanitizeText(adminNote);

  const existing = await db.manualPayment.findUnique({
    where: { id: submissionId },
    include: {
      order: {
        include: {
          course: { select: { id: true, title: true, slug: true } },
        },
      },
    },
  });

  if (!existing) {
    return { success: false, error: "Payment submission not found." };
  }

  if (existing.status === "VERIFIED") {
    return { success: false, error: "This payment has already been verified." };
  }

  await db.$transaction(async (tx) => {
    await tx.manualPayment.update({
      where: { id: existing.id },
      data: {
        status: decision,
        adminNote: cleanNote || null,
        reviewedById: admin.id,
        reviewedAt: new Date(),
      },
    });

    if (decision === "VERIFIED") {
      await tx.order.update({
        where: { id: existing.orderId },
        data: { status: "COMPLETED" },
      });

      await tx.payment.upsert({
        where: { orderId: existing.orderId },
        update: {},
        create: {
          orderId: existing.orderId,
          providerTxnId: existing.transactionId,
          amount: existing.amount,
          currency: existing.currency,
          status: "SUCCESS",
          paymentMethod: existing.method,
          metadata: JSON.stringify({
            manualPaymentId: existing.id,
            verifiedBy: admin.id,
            verifiedAt: new Date().toISOString(),
          }),
        },
      });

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
    } else {
      // Allow the student to submit a corrected receipt on the order
      await tx.order.update({
        where: { id: existing.orderId },
        data: { status: "PENDING" },
      });
    }

    await tx.auditLog.create({
      data: {
        action:
          decision === "VERIFIED"
            ? "MANUAL_PAYMENT_VERIFIED"
            : "MANUAL_PAYMENT_REJECTED",
        entity: "ManualPayment",
        entityId: existing.id,
        userId: admin.id,
        details: JSON.stringify({
          transactionId: existing.transactionId,
          orderNumber: existing.order.orderNumber,
          amount: existing.amount,
          decision,
        }),
      },
    });
  });

  // Notify student about verification result
  await createNotification(existing.userId, {
    type: "ENROLLMENT",
    title:
      decision === "VERIFIED"
        ? "Payment Verified — Course Unlocked!"
        : "Payment Receipt Rejected",
    message:
      decision === "VERIFIED"
        ? `Your payment (TID: ${existing.transactionId}) for "${existing.order.course.title}" is verified. You now have full course access!`
        : `Your payment receipt (TID: ${existing.transactionId}) for "${existing.order.course.title}" was rejected.${cleanNote ? ` Reason: ${cleanNote}` : ""}`,
    link:
      decision === "VERIFIED"
        ? `/courses/${existing.order.course.slug}`
        : `/checkout/${existing.order.course.slug}`,
  });

  // Under-18 Milestone: Dispatch enrollment confirmation report to parent upon verification
  if (decision === "VERIFIED") {
    try {
      const student = await db.user.findUnique({
        where: { id: existing.userId },
        select: { age: true, parentEmail: true },
      });
      if (
        student?.age !== null &&
        student?.age !== undefined &&
        student.age < 18 &&
        student.parentEmail
      ) {
        await sendParentAcademicReport({
          studentId: existing.userId,
          courseId: existing.courseId,
          reportType: "ENROLLMENT",
          customNote: `Payment verified and enrollment confirmed for "${existing.order.course.title}".`,
        });
      }
    } catch {
      // Non-blocking
    }
  }

  revalidatePath("/dashboard/admin/payments");
  revalidatePath(`/checkout/${existing.order.course.slug}`);
  revalidatePath(`/courses/${existing.order.course.slug}`);
  revalidatePath("/dashboard/student");
  revalidatePath("/dashboard/student/courses");

  return {
    success: true,
    submissionId: existing.id,
    transactionId: existing.transactionId,
  };
}
