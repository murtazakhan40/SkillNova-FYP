import { describe, it, expect } from "vitest";
import { isTrainerApproved } from "@/lib/trainer-approval";
import { canAccessAdmissionDocument, sanitizeAdmissionFileName } from "@/lib/admissions";
import { canAccessPaymentReceipt, normalizeTransactionId } from "@/lib/manual-payments";
import { canParentViewStudent } from "@/lib/parent-portal";
import { canAccessSchoolAdmissionDocument } from "@/lib/school-admissions";
import { sanitizeLocalPageUrl } from "@/lib/safety";

describe("security regression guards (admissions, parent, fees, docs, classes)", () => {
  it("blocks unapproved trainers from teaching/management actions", () => {
    expect(isTrainerApproved("TRAINER", "PENDING")).toBe(false);
    expect(isTrainerApproved("TRAINER", "REJECTED")).toBe(false);
    expect(isTrainerApproved("TRAINER", "APPROVED")).toBe(true);
    expect(isTrainerApproved("ADMIN", "PENDING")).toBe(true);
  });

  it("prevents IDOR on private admission docs, school docs, and payment receipts", () => {
    const owner = { id: "s1", role: "STUDENT" };
    const stranger = { id: "s2", role: "STUDENT" };
    const trainer = { id: "t1", role: "TRAINER" };
    const admin = { id: "a1", role: "ADMIN" };
    const target = { userId: "s1" };

    for (const check of [
      canAccessAdmissionDocument,
      canAccessSchoolAdmissionDocument,
      canAccessPaymentReceipt,
    ]) {
      expect(check(owner, target)).toBe(true);
      expect(check(admin, target)).toBe(true);
      expect(check(stranger, target)).toBe(false);
      expect(check(trainer, target)).toBe(false);
      expect(check(null, target)).toBe(false);
    }
  });

  it("blocks path traversal in filenames and external URLs in safety reports", () => {
    expect(sanitizeAdmissionFileName("../../../etc/shadow")).toBe("shadow");
    expect(sanitizeLocalPageUrl("//phishing.example")).toBeNull();
    expect(sanitizeLocalPageUrl("javascript:alert(1)")).toBeNull();
  });

  it("normalizes transaction IDs to prevent duplicate bypass", () => {
    expect(normalizeTransactionId("tid 123-abc")).toBe(
      normalizeTransactionId("  TID123-ABC ")
    );
  });

  it("enforces strict parent-child isolation", () => {
    expect(canParentViewStudent({ id: "p1", role: "PARENT" }, ["child-a"], "child-a")).toBe(true);
    expect(canParentViewStudent({ id: "p1", role: "PARENT" }, ["child-a"], "child-b")).toBe(false);
  });
});
