import { describe, it, expect } from "vitest";
import {
  LinkParentStudentSchema,
  canParentViewStudent,
  filterByLinkedChildren,
} from "@/lib/parent-portal";

describe("parent-portal helpers", () => {
  it("allows parents to view ONLY their own linked children", () => {
    expect(canParentViewStudent({ id: "p1", role: "PARENT" }, ["c1", "c2"], "c1")).toBe(true);
    expect(canParentViewStudent({ id: "p1", role: "PARENT" }, ["c1", "c2"], "c3")).toBe(false);
    expect(canParentViewStudent({ id: "a1", role: "ADMIN" }, [], "c3")).toBe(true);
    expect(canParentViewStudent({ id: "s1", role: "STUDENT" }, ["c1"], "c1")).toBe(false);
    expect(canParentViewStudent(null, ["c1"], "c1")).toBe(false);
  });

  it("filters records strictly by linked children IDs", () => {
    const records = [
      { id: "r1", userId: "c1" },
      { id: "r2", userId: "c2" },
      { id: "r3", userId: "other" },
    ];
    expect(filterByLinkedChildren(records, ["c1"]).map((r) => r.id)).toEqual(["r1"]);
    expect(filterByLinkedChildren(records, []).length).toBe(0);
  });

  it("validates LinkParentStudentSchema", () => {
    expect(
      LinkParentStudentSchema.safeParse({
        parentEmail: "parent@example.com",
        studentEmail: "child@example.com",
        relationship: "Father",
      }).success
    ).toBe(true);
    expect(
      LinkParentStudentSchema.safeParse({
        parentEmail: "not-an-email",
        studentEmail: "child@example.com",
      }).success
    ).toBe(false);
  });
});
