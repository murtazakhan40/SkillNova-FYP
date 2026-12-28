import { z } from "zod";

/**
 * Verifies that a parent user is authorized to view a specific student's data.
 * Only ADMIN or a PARENT explicitly linked to that studentId is allowed.
 */
export function canParentViewStudent(
  user: { id: string; role: string } | null | undefined,
  linkedStudentIds: string[],
  targetStudentId: string
): boolean {
  if (!user) return false;
  if (user.role === "ADMIN") return true;
  if (user.role !== "PARENT") return false;
  return linkedStudentIds.includes(targetStudentId);
}

/**
 * Filters a list of records down to only those belonging to linked children.
 */
export function filterByLinkedChildren<T extends { userId: string }>(
  records: T[],
  linkedStudentIds: string[]
): T[] {
  const allowed = new Set(linkedStudentIds);
  return records.filter((r) => allowed.has(r.userId));
}

export const LinkParentStudentSchema = z.object({
  parentEmail: z.string().trim().toLowerCase().email("Valid parent email required."),
  studentEmail: z.string().trim().toLowerCase().email("Valid student email required."),
  relationship: z.string().trim().min(2).max(40).default("Parent"),
});
