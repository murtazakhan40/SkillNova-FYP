import path from "node:path";
import crypto from "node:crypto";
import { z } from "zod";

export type AdmissionStatus = "PENDING" | "APPROVED" | "REJECTED";
export type AdmissionIdType = "CNIC" | "B_FORM";

export const ADMISSION_STATUSES: AdmissionStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
];

export const ADMISSION_ID_TYPES: AdmissionIdType[] = ["CNIC", "B_FORM"];

/**
 * Private upload directory stored strictly outside `/public`.
 * Files can only be downloaded through the authenticated API route.
 */
export const ADMISSION_UPLOAD_DIR = path.resolve(
  process.cwd(),
  "private_uploads",
  "admissions"
);

export const MAX_ADMISSION_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_ADMISSION_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_ADMISSION_EXTENSIONS = [
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export function isAdmissionRequired(learningType: string | null | undefined): boolean {
  const upper = (learningType || "").trim().toUpperCase();
  return upper === "ONLINE" || upper === "PRACTICAL";
}

/**
 * Validates and normalizes Pakistani CNIC or B-Form number to `XXXXX-XXXXXXX-X`.
 * Returns normalized string if valid, otherwise null.
 */
export function normalizeCnicOrBForm(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 13) return null;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export function isValidCnicOrBForm(raw: string | null | undefined): boolean {
  return normalizeCnicOrBForm(raw) !== null;
}

export function sanitizeAdmissionFileName(name: string | null | undefined): string {
  const base = path.basename(name || "document");
  const cleaned = base
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .slice(0, 100);
  return cleaned || "document";
}

export function getExtensionFromMime(mime: string): string {
  switch (mime) {
    case "application/pdf":
      return ".pdf";
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    default:
      return ".bin";
  }
}

/**
 * Defense-in-depth magic-byte verification for uploaded documents.
 */
export function hasValidMagicBytes(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;
  switch (mime) {
    case "application/pdf":
      return buffer.subarray(0, 4).toString("ascii") === "%PDF";
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    default:
      return false;
  }
}

export function generateApplicationCode(year: number = new Date().getFullYear()): string {
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ADM-${year}-${token}`;
}

/**
 * Strict access check for private admission documents.
 * Only the owning applicant or an ADMIN may download documents.
 */
export function canAccessAdmissionDocument(
  user: { id: string; role: string } | null | undefined,
  application: { userId: string } | null | undefined
): boolean {
  if (!user || !application) return false;
  return user.role === "ADMIN" || application.userId === user.id;
}

export function getAdmissionStatusMeta(status: string): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  switch (status.toUpperCase()) {
    case "APPROVED":
      return {
        label: "Approved",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dotClass: "bg-emerald-500",
      };
    case "REJECTED":
      return {
        label: "Rejected",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
        dotClass: "bg-rose-500",
      };
    default:
      return {
        label: "Pending Review",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
        dotClass: "bg-amber-500",
      };
  }
}

export const AdmissionApplicationSchema = z
  .object({
    courseId: z.string().min(1, "Please select a course."),
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(80, "Full name cannot exceed 80 characters."),
    phone: z
      .string()
      .trim()
      .min(7, "Please provide a valid phone / WhatsApp number.")
      .max(30, "Phone number cannot exceed 30 characters."),
    idType: z.enum(["CNIC", "B_FORM"]),
    idNumber: z
      .string()
      .trim()
      .refine((v) => isValidCnicOrBForm(v), {
        message: "Enter a valid 13-digit CNIC or B-Form number (e.g. 12345-1234567-1).",
      }),
    city: z
      .string()
      .trim()
      .min(2, "City is required.")
      .max(60, "City name cannot exceed 60 characters."),
    educationLevel: z
      .string()
      .trim()
      .min(2, "Please select your education level.")
      .max(80, "Education level cannot exceed 80 characters."),
    motivation: z
      .string()
      .trim()
      .max(1000, "Statement cannot exceed 1000 characters.")
      .optional()
      .nullable()
      .or(z.literal("")),
    age: z.coerce
      .number()
      .int("Age must be a whole number.")
      .min(10, "Applicants must be at least 10 years old.")
      .max(100, "Please enter a valid age."),
    parentName: z.string().trim().max(80).optional().nullable().or(z.literal("")),
    parentEmail: z
      .string()
      .trim()
      .toLowerCase()
      .optional()
      .nullable()
      .or(z.literal(""))
      .refine(
        (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        "Please provide a valid guardian email address."
      ),
    parentPhone: z.string().trim().max(30).optional().nullable().or(z.literal("")),
    parentRelationship: z.string().trim().max(50).optional().nullable().or(z.literal("")),
    parentConsentGiven: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.age < 18) {
      if (!data.parentName || data.parentName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Parent/guardian full name is required for applicants under 18.",
          path: ["parentName"],
        });
      }
      if (!data.parentEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.parentEmail.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "A valid parent/guardian email is required for applicants under 18.",
          path: ["parentEmail"],
        });
      }
      if (!data.parentPhone || data.parentPhone.trim().length < 7) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Parent/guardian phone number is required for applicants under 18.",
          path: ["parentPhone"],
        });
      }
      if (!data.parentConsentGiven) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Guardian consent confirmation is required for applicants under 18.",
          path: ["parentConsentGiven"],
        });
      }
    }
  });

export const AdmissionReviewSchema = z
  .object({
    applicationId: z.string().min(1, "Application ID is required."),
    decision: z.enum(["APPROVED", "REJECTED"]),
    adminNote: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "REJECTED" && (!data.adminNote || data.adminNote.trim().length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please provide a brief reason (at least 5 characters) when rejecting an application.",
        path: ["adminNote"],
      });
    }
  });
