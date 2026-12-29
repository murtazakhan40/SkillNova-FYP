import path from "node:path";
import { z } from "zod";

export type ManualPaymentMethod = "JAZZCASH" | "EASYPAISA" | "BANK_TRANSFER";
export type ManualPaymentStatus = "PENDING" | "VERIFIED" | "REJECTED";

/**
 * Private upload directory for payment receipts (strictly outside `/public`).
 */
export const RECEIPT_UPLOAD_DIR = path.resolve(
  process.cwd(),
  "private_uploads",
  "receipts"
);

export const MAX_RECEIPT_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_RECEIPT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_RECEIPT_EXTENSIONS = [
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export interface PaymentAccountDetail {
  method: ManualPaymentMethod;
  title: string;
  accountTitle: string;
  accountNumber: string;
  bankName?: string;
  iban?: string;
  instructions: string;
  badgeClass: string;
}

/**
 * Returns Shaheed Muhammad Wazir Academy receiving account details for JazzCash, Easypaisa, and Bank Transfer.
 * Override values cleanly using environment variables without changing code.
 */
export function getPaymentAccounts(): PaymentAccountDetail[] {
  return [
    {
      method: "JAZZCASH",
      title: "JazzCash",
      accountTitle: process.env.JAZZCASH_ACCOUNT_TITLE || "Shaheed Muhammad Wazir Academy",
      accountNumber: process.env.JAZZCASH_ACCOUNT_NUMBER || "Configure JAZZCASH_ACCOUNT_NUMBER in .env",
      instructions:
        "Send the exact course fee to our JazzCash mobile account, copy the TID / Transaction ID from the SMS confirmation, and upload a screenshot or PDF receipt below.",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    },
    {
      method: "EASYPAISA",
      title: "Easypaisa",
      accountTitle: process.env.EASYPAISA_ACCOUNT_TITLE || "Shaheed Muhammad Wazir Academy",
      accountNumber: process.env.EASYPAISA_ACCOUNT_NUMBER || "Configure EASYPAISA_ACCOUNT_NUMBER in .env",
      instructions:
        "Transfer the exact fee via Easypaisa app or USSD, note the Transaction ID (TID), and attach the payment screenshot or receipt PDF below.",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      method: "BANK_TRANSFER",
      title: "Bank Transfer",
      bankName: process.env.BANK_NAME || "Meezan Bank / HBL (Update in .env)",
      accountTitle: process.env.BANK_ACCOUNT_TITLE || "Shaheed Muhammad Wazir Academy",
      accountNumber: process.env.BANK_ACCOUNT_NUMBER || "0000-0000000000",
      iban: process.env.BANK_IBAN || "PK00MEZN0000000000000000",
      instructions:
        "Send the exact fee via mobile banking, Raast, or ATM transfer. Enter the bank reference / transaction ID and upload the transfer receipt.",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    },
  ];
}

/**
 * Normalizes a transaction ID / TID to uppercase trimmed string so duplicate checks
 * cannot be bypassed with spaces or lowercase letters.
 */
export function normalizeTransactionId(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.trim().replace(/\s+/g, "").toUpperCase();
}

export function isValidTransactionId(raw: string | null | undefined): boolean {
  const normalized = normalizeTransactionId(raw);
  return /^[A-Z0-9-]{6,40}$/.test(normalized);
}

export function canAccessPaymentReceipt(
  user: { id: string; role: string } | null | undefined,
  submission: { userId: string } | null | undefined
): boolean {
  if (!user || !submission) return false;
  return user.role === "ADMIN" || submission.userId === user.id;
}

export function getManualPaymentMethodLabel(method: string): string {
  switch (method.toUpperCase()) {
    case "JAZZCASH":
      return "JazzCash";
    case "EASYPAISA":
      return "Easypaisa";
    case "BANK_TRANSFER":
      return "Bank Transfer";
    default:
      return method;
  }
}

export function getManualPaymentStatusMeta(status: string) {
  switch (status.toUpperCase()) {
    case "VERIFIED":
      return {
        label: "Verified • Course Unlocked",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "REJECTED":
      return {
        label: "Rejected",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      };
    default:
      return {
        label: "Pending Admin Verification",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
  }
}

export const ManualPaymentSubmitSchema = z.object({
  orderNumber: z.string().trim().min(1, "Order reference is required."),
  method: z.enum(["JAZZCASH", "EASYPAISA", "BANK_TRANSFER"]),
  transactionId: z
    .string()
    .trim()
    .refine((v) => isValidTransactionId(v), {
      message: "Enter a valid Transaction ID / TID (6–40 letters, digits, or dashes).",
    }),
  senderName: z
    .string()
    .trim()
    .min(2, "Sender account holder name is required.")
    .max(80, "Sender name cannot exceed 80 characters."),
  senderAccount: z
    .string()
    .trim()
    .max(40, "Sender account number is too long.")
    .optional()
    .nullable()
    .or(z.literal("")),
});

export const ManualPaymentReviewSchema = z
  .object({
    submissionId: z.string().min(1, "Submission ID is required."),
    decision: z.enum(["VERIFIED", "REJECTED"]),
    adminNote: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "REJECTED" && (!data.adminNote || data.adminNote.trim().length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please provide a clear reason (at least 5 characters) when rejecting a payment.",
        path: ["adminNote"],
      });
    }
  });
