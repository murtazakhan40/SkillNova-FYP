import { z } from "zod";

export const SCHOOL_LEVELS = [
  "PRIMARY",
  "MIDDLE",
  "MATRIC",
  "INTERMEDIATE",
] as const;

export type SchoolLevel = (typeof SCHOOL_LEVELS)[number];

export function getSchoolLevelMeta(level: string): {
  label: string;
  range: string;
  badgeClass: string;
} {
  switch (level.toUpperCase()) {
    case "PRIMARY":
      return {
        label: "Primary",
        range: "Classes 1–5",
        badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      };
    case "MIDDLE":
      return {
        label: "Middle",
        range: "Classes 6–8",
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "MATRIC":
      return {
        label: "Matric (SSC)",
        range: "Classes 9–10",
        badgeClass: "bg-orange-50 text-[#EA580C] border-orange-200",
      };
    default:
      return {
        label: "Intermediate (HSSC)",
        range: "Classes 11–12",
        badgeClass: "bg-[#0B1B3D]/10 text-[#0B1B3D] border-[#0B1B3D]/20",
      };
  }
}

export function normalizeCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export const BoardSchema = z.object({
  name: z.string().trim().min(2, "Board name is required.").max(100),
  code: z.string().trim().min(2, "Board code is required.").max(30),
  province: z.string().trim().min(2, "Province/region is required.").max(60),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const SchoolClassSchema = z.object({
  grade: z.coerce.number().int().min(1, "Grade must be 1–12.").max(12, "Grade must be 1–12."),
  name: z.string().trim().min(2, "Class name is required.").max(80),
  level: z.enum(SCHOOL_LEVELS),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const StudyGroupSchema = z.object({
  name: z.string().trim().min(2, "Group name is required.").max(80),
  code: z.string().trim().min(2, "Group code is required.").max(40),
  level: z.enum(["MATRIC", "INTERMEDIATE"]),
  description: z.string().trim().max(300).optional().nullable().or(z.literal("")),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const SchoolSubjectSchema = z.object({
  name: z.string().trim().min(2, "Subject name is required.").max(100),
  code: z.string().trim().min(2, "Subject code is required.").max(60),
  classId: z.string().min(1, "Please select a class."),
  groupId: z.string().optional().nullable().or(z.literal("")),
  boardId: z.string().optional().nullable().or(z.literal("")),
  isCompulsory: z.boolean().default(true),
  description: z.string().trim().max(300).optional().nullable().or(z.literal("")),
  order: z.coerce.number().int().min(0).max(999).default(0),
});
