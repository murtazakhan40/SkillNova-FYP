import { describe, it, expect } from "vitest";
import {
  BoardSchema,
  SCHOOL_LEVELS,
  SchoolClassSchema,
  SchoolSubjectSchema,
  StudyGroupSchema,
  getSchoolLevelMeta,
  normalizeCode,
} from "@/lib/school-education";

describe("school-education helpers", () => {
  it("supports Primary, Middle, Matric, and Intermediate levels", () => {
    expect(SCHOOL_LEVELS).toEqual(["PRIMARY", "MIDDLE", "MATRIC", "INTERMEDIATE"]);
    expect(getSchoolLevelMeta("PRIMARY").range).toBe("Classes 1–5");
    expect(getSchoolLevelMeta("MIDDLE").range).toBe("Classes 6–8");
    expect(getSchoolLevelMeta("MATRIC").range).toBe("Classes 9–10");
    expect(getSchoolLevelMeta("INTERMEDIATE").range).toBe("Classes 11–12");
  });

  it("normalizes board, group, and subject codes cleanly", () => {
    expect(normalizeCode("  bise peshawar! ")).toBe("BISE_PESHAWAR");
    expect(normalizeCode("inter-pre-med")).toBe("INTER_PRE_MED");
  });

  it("validates Board, Class, Group, and Subject schemas", () => {
    expect(BoardSchema.safeParse({ name: "FBISE", code: "fbise", province: "Federal" }).success).toBe(true);
    expect(SchoolClassSchema.safeParse({ grade: 9, name: "Class 9", level: "MATRIC" }).success).toBe(true);
    expect(SchoolClassSchema.safeParse({ grade: 13, name: "Class 13", level: "INTERMEDIATE" }).success).toBe(false);
    expect(StudyGroupSchema.safeParse({ name: "ICS", code: "INTER_ICS", level: "INTERMEDIATE" }).success).toBe(true);
    expect(StudyGroupSchema.safeParse({ name: "Kids", code: "KIDS", level: "PRIMARY" }).success).toBe(false);
    expect(SchoolSubjectSchema.safeParse({ name: "Physics", code: "C9_PHY", classId: "cls-1" }).success).toBe(true);
  });
});
