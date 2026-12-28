import path from "node:path";
import crypto from "node:crypto";
import { z } from "zod";
import { isValidCnicOrBForm } from "@/lib/admissions";

export const SCHOOL_ADMISSION_UPLOAD_DIR = path.resolve(
  process.cwd(),
  "private_uploads",
  "school_admissions"
);

export function generateSchoolApplicationCode(year: number = new Date().getFullYear()): string {
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SCH-${year}-${token}`;
}

/**
 * Generates a unique, human-readable Roll Number on approval.
 * Example: `SN-2026-C09-4A7F`
 */
export function generateRollNumber(
  grade: number,
  year: number = new Date().getFullYear()
): string {
  const gradePad = String(grade).padStart(2, "0");
  const token = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SN-${year}-C${gradePad}-${token}`;
}

export function canAccessSchoolAdmissionDocument(
  user: { id: string; role: string } | null | undefined,
  admission: { userId: string } | null | undefined
): boolean {
  if (!user || !admission) return false;
  return user.role === "ADMIN" || admission.userId === user.id;
}

export const SchoolAdmissionSchema = z
  .object({
    fullName: z.string().trim().min(2, "Student full name is required.").max(80),
    phone: z.string().trim().min(7, "Valid phone number is required.").max(30),
    city: z.string().trim().min(2, "City is required.").max(60),
    age: z.coerce.number().int().min(5, "Age must be at least 5.").max(100),
    idType: z.enum(["B_FORM", "CNIC"]),
    idNumber: z
      .string()
      .trim()
      .refine((v) => isValidCnicOrBForm(v), {
        message: "Enter a valid 13-digit B-Form or CNIC number (XXXXX-XXXXXXX-X).",
      }),
    medium: z.enum(["ENGLISH", "URDU"]).default("ENGLISH"),
    classType: z.enum(["ONLINE", "RECORDED", "PRACTICAL"]).default("ONLINE"),
    classId: z.string().min(1, "Please select a class."),
    groupId: z.string().optional().nullable().or(z.literal("")),
    boardId: z.string().min(1, "Please select an examination board."),
    previousResult: z.string().trim().min(2, "Please enter your previous exam result.").max(120),
    subjects: z.array(z.string().min(1)).min(1, "Please select at least one subject."),
    parentName: z.string().trim().max(80).optional().nullable().or(z.literal("")),
    parentEmail: z
      .string()
      .trim()
      .toLowerCase()
      .optional()
      .nullable()
      .or(z.literal(""))
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: "Please provide a valid parent/guardian email.",
      }),
    parentPhone: z.string().trim().max(30).optional().nullable().or(z.literal("")),
    parentRelationship: z.string().trim().max(50).optional().nullable().or(z.literal("")),
    parentConsentGiven: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.age < 18) {
      if (!data.parentName || data.parentName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Parent/guardian name is required for students under 18.",
          path: ["parentName"],
        });
      }
      if (!data.parentEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.parentEmail.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Valid parent/guardian email is required for students under 18.",
          path: ["parentEmail"],
        });
      }
      if (!data.parentPhone || data.parentPhone.trim().length < 7) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Parent/guardian phone number is required for students under 18.",
          path: ["parentPhone"],
        });
      }
      if (!data.parentConsentGiven) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Parent/guardian consent checkbox is required for students under 18.",
          path: ["parentConsentGiven"],
        });
      }
    }
  });

export const SchoolAdmissionReviewSchema = z
  .object({
    admissionId: z.string().min(1, "Admission ID is required."),
    decision: z.enum(["APPROVED", "REJECTED"]),
    adminNote: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "REJECTED" && (!data.adminNote || data.adminNote.trim().length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a brief reason (at least 5 characters) when rejecting.",
        path: ["adminNote"],
      });
    }
  });
