"use server";

import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  FeeStructureSchema,
  GenerateFeeInvoiceSchema,
  SCHOOL_FEE_UPLOAD_DIR,
  SubmitFeeReceiptSchema,
  calculateNetFee,
  generateFeeInvoiceNumber,
} from "@/lib/school-fees";
import {
  ALLOWED_RECEIPT_EXTENSIONS,
  ALLOWED_RECEIPT_MIME_TYPES,
  MAX_RECEIPT_FILE_SIZE,
  normalizeTransactionId,
} from "@/lib/manual-payments";
import {
  getExtensionFromMime,
  hasValidMagicBytes,
  sanitizeAdmissionFileName,
} from "@/lib/admissions";
import { createNotification } from "@/lib/notifications";

export interface FeeActionResult {
  success: boolean;
  error?: string;
}

function revalidateFees() {
  revalidatePath("/dashboard/admin/school-fees");
  revalidatePath("/dashboard/student/fees");
}

export async function saveClassFeeStructureAction(formData: FormData): Promise<FeeActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = FeeStructureSchema.safeParse({
    classId: formData.get("classId")?.toString() || "",
    className: formData.get("className")?.toString() || "",
    monthlyFee: formData.get("monthlyFee")?.toString() || "0",
    dueDayOfMonth: formData.get("dueDayOfMonth")?.toString() || "10",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  await db.classFeeStructure.upsert({
    where: { classId: parsed.data.classId },
    update: {
      className: parsed.data.className,
      monthlyFee: parsed.data.monthlyFee,
      dueDayOfMonth: parsed.data.dueDayOfMonth,
    },
    create: parsed.data,
  });

  revalidateFees();
  return { success: true };
}

export async function generateFeeInvoiceAction(formData: FormData): Promise<FeeActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = GenerateFeeInvoiceSchema.safeParse({
    studentEmail: formData.get("studentEmail")?.toString() || "",
    studentName: formData.get("studentName")?.toString() || "",
    className: formData.get("className")?.toString() || "",
    billingMonth: formData.get("billingMonth")?.toString() || "",
    baseAmount: formData.get("baseAmount")?.toString() || "0",
    discountAmount: formData.get("discountAmount")?.toString() || "0",
    discountReason: formData.get("discountReason")?.toString() || "",
    dueDate: formData.get("dueDate")?.toString() || "",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const dueDate = new Date(parsed.data.dueDate);
  if (Number.isNaN(dueDate.getTime())) return { success: false, error: "Invalid due date." };

  const netAmount = calculateNetFee(parsed.data.baseAmount, parsed.data.discountAmount);
  const student = await db.user.findUnique({
    where: { email: parsed.data.studentEmail },
    select: { id: true },
  });

  const invoice = await db.feeInvoice.create({
    data: {
      invoiceNumber: generateFeeInvoiceNumber(),
      studentEmail: parsed.data.studentEmail,
      studentName: parsed.data.studentName,
      userId: student?.id || null,
      className: parsed.data.className,
      billingMonth: parsed.data.billingMonth,
      baseAmount: parsed.data.baseAmount,
      discountAmount: parsed.data.discountAmount,
      discountReason: parsed.data.discountReason || null,
      netAmount,
      dueDate,
      status: netAmount === 0 ? "PAID" : "UNPAID",
      paidAt: netAmount === 0 ? new Date() : null,
    },
  });

  if (student && netAmount > 0) {
    await createNotification(student.id, {
      type: "ENROLLMENT",
      title: `Monthly Fee Due — ${parsed.data.billingMonth}`,
      message: `Invoice ${invoice.invoiceNumber} (PKR ${netAmount}) for ${parsed.data.className} is due by ${dueDate.toLocaleDateString("en-PK")}.`,
      link: "/dashboard/student/fees",
    });
  }

  revalidateFees();
  return { success: true };
}

export async function submitFeeReceiptAction(formData: FormData): Promise<FeeActionResult> {
  const user = await requireAuth();
  const parsed = SubmitFeeReceiptSchema.safeParse({
    invoiceId: formData.get("invoiceId")?.toString() || "",
    method: formData.get("method")?.toString() || "JAZZCASH",
    transactionId: formData.get("transactionId")?.toString() || "",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const tid = normalizeTransactionId(parsed.data.transactionId);
  const invoice = await db.feeInvoice.findUnique({ where: { id: parsed.data.invoiceId } });
  if (!invoice || invoice.studentEmail.toLowerCase() !== user.email.toLowerCase()) {
    return { success: false, error: "Invoice not found or unauthorized." };
  }
  if (invoice.status === "PAID") {
    return { success: false, error: "This invoice is already paid." };
  }

  // Cross-table duplicate TID check across FeeInvoice, ManualPayment, and Payment ledger
  const [dupFee, dupCourseManual, dupLedger] = await Promise.all([
    db.feeInvoice.findUnique({ where: { transactionId: tid }, select: { id: true } }),
    db.manualPayment.findUnique({ where: { transactionId: tid }, select: { id: true } }),
    db.payment.findUnique({ where: { providerTxnId: tid }, select: { id: true } }),
  ]);
  if (dupFee || dupCourseManual || dupLedger) {
    return {
      success: false,
      error: `Transaction ID "${tid}" has already been used. Duplicate transaction IDs are blocked across all payments.`,
    };
  }

  const file = formData.get("receipt");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_RECEIPT_FILE_SIZE) {
    return { success: false, error: "Please upload a valid receipt file (max 5 MB)." };
  }
  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED_RECEIPT_MIME_TYPES.includes(mime as (typeof ALLOWED_RECEIPT_MIME_TYPES)[number])) {
    return { success: false, error: "Only PDF, JPG, PNG, and WebP receipts are accepted." };
  }
  const ext = path.extname(file.name || "").toLowerCase();
  if (ext && !ALLOWED_RECEIPT_EXTENSIONS.includes(ext as (typeof ALLOWED_RECEIPT_EXTENSIONS)[number])) {
    return { success: false, error: "Invalid file extension." };
  }
  const buf = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(buf, mime)) {
    return { success: false, error: "File content does not match declared type." };
  }

  await fs.mkdir(SCHOOL_FEE_UPLOAD_DIR, { recursive: true });
  const key = `${crypto.randomUUID()}${getExtensionFromMime(mime)}`;
  const fullPath = path.resolve(SCHOOL_FEE_UPLOAD_DIR, key);
  if (!fullPath.startsWith(SCHOOL_FEE_UPLOAD_DIR + path.sep)) {
    return { success: false, error: "Invalid storage destination." };
  }
  await fs.writeFile(fullPath, buf);

  try {
    await db.feeInvoice.update({
      where: { id: invoice.id },
      data: {
        method: parsed.data.method,
        transactionId: tid,
        receiptKey: key,
        receiptName: sanitizeAdmissionFileName(file.name),
        receiptMime: mime,
        status: "PENDING_VERIFICATION",
      },
    });
    revalidateFees();
    return { success: true };
  } catch (err) {
    await fs.unlink(fullPath).catch(() => {});
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { success: false, error: `Transaction ID "${tid}" is already used.` };
    }
    return { success: false, error: "Unable to save receipt." };
  }
}

export async function reviewFeeInvoiceAction(
  invoiceId: string,
  decision: "PAID" | "REJECTED",
  adminNote: string = ""
): Promise<FeeActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const invoice = await db.feeInvoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) return { success: false, error: "Invoice not found." };

  await db.feeInvoice.update({
    where: { id: invoiceId },
    data: {
      status: decision,
      adminNote: adminNote.trim() || null,
      paidAt: decision === "PAID" ? new Date() : null,
    },
  });

  await db.auditLog.create({
    data: {
      action: decision === "PAID" ? "SCHOOL_FEE_VERIFIED" : "SCHOOL_FEE_REJECTED",
      entity: "FeeInvoice",
      entityId: invoiceId,
      userId: admin.id,
      details: JSON.stringify({
        invoiceNumber: invoice.invoiceNumber,
        transactionId: invoice.transactionId,
        netAmount: invoice.netAmount,
        decision,
      }),
    },
  });

  if (invoice.userId) {
    await createNotification(invoice.userId, {
      type: "ENROLLMENT",
      title: decision === "PAID" ? "Monthly Fee Verified!" : "Fee Receipt Rejected",
      message:
        decision === "PAID"
          ? `Fee invoice ${invoice.invoiceNumber} (${invoice.billingMonth}) is verified as PAID.`
          : `Fee invoice ${invoice.invoiceNumber} was rejected.${adminNote ? ` Reason: ${adminNote}` : ""}`,
      link: "/dashboard/student/fees",
    });
  }

  revalidateFees();
  return { success: true };
}
