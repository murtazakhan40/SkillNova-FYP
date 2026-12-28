import { z } from "zod";

export const SAFETY_CATEGORIES = [
  "INAPPROPRIATE_CONTENT",
  "BULLYING",
  "UNSAFE_BEHAVIOR",
  "PRIVACY",
  "OTHER",
] as const;

export const SafetyReportSchema = z.object({
  category: z.enum(SAFETY_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(10, "Please describe the concern in at least 10 characters.")
    .max(1500, "Description cannot exceed 1500 characters."),
  pageUrl: z.string().trim().max(300).optional().nullable().or(z.literal("")),
});

export function getSafetyCategoryLabel(category: string): string {
  switch (category.toUpperCase()) {
    case "INAPPROPRIATE_CONTENT":
      return "Inappropriate Content";
    case "BULLYING":
      return "Bullying / Harassment";
    case "UNSAFE_BEHAVIOR":
      return "Unsafe Behavior";
    case "PRIVACY":
      return "Privacy / Data Concern";
    default:
      return "Other Safety Concern";
  }
}

export function sanitizeLocalPageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed.slice(0, 300);
  }
  return null;
}
