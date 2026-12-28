import path from "node:path";
import crypto from "node:crypto";
import { z } from "zod";
import { isValidTransactionId } from "@/lib/manual-payments";

export const SCHOOL_FEE_UPLOAD_DIR = path.resolve(
  process.cwd(),
  "private_uploads",
  "school_fees"
);

export function calculateNetFee(baseAmount: number, discountAmount: number): number {
  const safeBase = Math.max(0, Number.isFinite(baseAmount) ? baseAmount : 0);
  const safeDisc = Math.max(0, Math.min(safeBase, Number.isFinite(discountAmount) ? discountAmount : 0));
  return Math.round((safeBase - safeDisc) * 100) / 100;
}

export function generateFeeInvoiceNumber(year: number = new Date().getFullYear()): string {
  return `FEE-${year}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export function isFeeOverdue(dueDate: Date, status: string, now: Date = new Date()): boolean {
  if (status === "PAID" || status === "PENDING_VERIFICATION") return false;
  return dueDate.getTime() < now.getTime();
}

export function getFeeStatusMeta(status: string) {
  switch (status.toUpperCase()) {
    case "PAID":
      return { label: "Paid", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    case "PENDING_VERIFICATION":
      return { label: "Pending Verification", badgeClass: "bg-amber-50 text-amber-700 border-amber-200" };
    case "REJECTED":
      return { label: "Rejected", badgeClass: "bg-rose-50 text-rose-700 border-rose-200" };
    default:
      return { label: "Unpaid", badgeClass: "bg-slate-100 text-slate-700 border-slate-200" };
  }
}

export const FeeStructureSchema = z.object({
  classId: z.string().min(1, "Please select a class."),
  className: z.string().min(1),
  monthlyFee: z.coerce.number().min(0, "Fee cannot be negative."),
  dueDayOfMonth: z.coerce.number().int().min(1).max(28).default(10),
});

export const GenerateFeeInvoiceSchema = z.object({
  studentEmail: z.string().trim().toLowerCase().email("Valid student email required."),
  studentName: z.string().trim().min(2, "Student name required.").max(80),
  className: z.string().trim().min(2, "Class name required.").max(60),
  billingMonth: z.string().regex(/^\d{4}-\d{2}$/, "Use YYYY-MM format (e.g. 2026-12)."),
  baseAmount: z.coerce.number().min(1, "Base fee must be greater than 0."),
  discountAmount: z.coerce.number().min(0).default(0),
  discountReason: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  dueDate: z.string().min(1, "Due date required."),
});

export const SubmitFeeReceiptSchema = z.object({
  invoiceId: z.string().min(1),
  method: z.enum(["JAZZCASH", "EASYPAISA", "BANK_TRANSFER"]),
  transactionId: z
    .string()
    .trim()
    .refine((v) => isValidTransactionId(v), {
      message: "Enter a valid Transaction ID / TID (6–40 alphanumeric characters).",
    }),
});
