import { describe, it, expect } from "vitest";
import {
  SchoolAdmissionReviewSchema,
  SchoolAdmissionSchema,
  canAccessSchoolAdmissionDocument,
  generateRollNumber,
} from "@/lib/school-admissions";

describe("school-admissions helpers", () => {
  it("generates unique Roll Numbers formatted SN-YYYY-CXX-XXXX", () => {
    const r1 = generateRollNumber(9, 2026);
    const r2 = generateRollNumber(12, 2026);
    expect(r1).toMatch(/^SN-2026-C09-[A-F0-9]{4}$/);
    expect(r2).toMatch(/^SN-2026-C12-[A-F0-9]{4}$/);
    expect(r1).not.toBe(r2);
  });

  it("restricts document access to owner and ADMIN", () => {
    expect(canAccessSchoolAdmissionDocument({ id: "u1", role: "STUDENT" }, { userId: "u1" })).toBe(true);
    expect(canAccessSchoolAdmissionDocument({ id: "a1", role: "ADMIN" }, { userId: "u1" })).toBe(true);
    expect(canAccessSchoolAdmissionDocument({ id: "u2", role: "STUDENT" }, { userId: "u1" })).toBe(false);
    expect(canAccessSchoolAdmissionDocument(null, { userId: "u1" })).toBe(false);
  });

  it("enforces parent details and consent for under-18 applicants", () => {
    const missing = SchoolAdmissionSchema.safeParse({
      fullName: "Bilal Ahmed",
      phone: "03001234567",
      city: "Lahore",
      age: 14,
      idType: "B_FORM",
      idNumber: "12345-1234567-1",
      classId: "c9",
      boardId: "b1",
      previousResult: "440/505",
      subjects: ["English", "Physics"],
      parentConsentGiven: false,
    });
    expect(missing.success).toBe(false);

    const valid = SchoolAdmissionSchema.safeParse({
      fullName: "Bilal Ahmed",
      phone: "03001234567",
      city: "Lahore",
      age: 14,
      idType: "B_FORM",
      idNumber: "12345-1234567-1",
      classId: "c9",
      boardId: "b1",
      previousResult: "440/505",
      subjects: ["English", "Physics"],
      parentName: "Kamran Ahmed",
      parentEmail: "kamran@example.com",
      parentPhone: "03011234567",
      parentConsentGiven: true,
    });
    expect(valid.success).toBe(true);
  });

  it("requires a reason when rejecting a school admission", () => {
    expect(
      SchoolAdmissionReviewSchema.safeParse({
        admissionId: "adm-1",
        decision: "REJECTED",
        adminNote: "",
      }).success
    ).toBe(false);

    expect(
      SchoolAdmissionReviewSchema.safeParse({
        admissionId: "adm-1",
        decision: "APPROVED",
        adminNote: "",
      }).success
    ).toBe(true);
  });
});
