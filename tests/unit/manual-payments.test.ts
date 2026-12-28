import { describe, it, expect } from "vitest";
import {
  ManualPaymentReviewSchema,
  ManualPaymentSubmitSchema,
  canAccessPaymentReceipt,
  getPaymentAccounts,
  isValidTransactionId,
  normalizeTransactionId,
} from "@/lib/manual-payments";

describe("manual-payments helpers", () => {
  it("normalizes transaction IDs so case/spacing cannot bypass uniqueness", () => {
    expect(normalizeTransactionId("  tid-123 456 ab ")).toBe("TID-123456AB");
    expect(normalizeTransactionId("abc12345")).toBe("ABC12345");
    expect(isValidTransactionId("JC-987654321")).toBe(true);
    expect(isValidTransactionId("123")).toBe(false);
    expect(isValidTransactionId("bad!id@#")).toBe(false);
  });

  it("provides JazzCash, Easypaisa, and Bank Transfer account details", () => {
    const accounts = getPaymentAccounts();
    expect(accounts.map((a) => a.method)).toEqual([
      "JAZZCASH",
      "EASYPAISA",
      "BANK_TRANSFER",
    ]);
  });

  it("restricts private receipt downloads to owner and ADMIN only", () => {
    const sub = { userId: "student-1" };
    expect(canAccessPaymentReceipt({ id: "student-1", role: "STUDENT" }, sub)).toBe(true);
    expect(canAccessPaymentReceipt({ id: "admin-1", role: "ADMIN" }, sub)).toBe(true);
    expect(canAccessPaymentReceipt({ id: "student-2", role: "STUDENT" }, sub)).toBe(false);
    expect(canAccessPaymentReceipt({ id: "trainer-1", role: "TRAINER" }, sub)).toBe(false);
    expect(canAccessPaymentReceipt(null, sub)).toBe(false);
  });

  it("validates ManualPaymentSubmitSchema and ManualPaymentReviewSchema", () => {
    expect(
      ManualPaymentSubmitSchema.safeParse({
        orderNumber: "ORD-2026-1234",
        method: "JAZZCASH",
        transactionId: "TID99887766",
        senderName: "Ali Khan",
      }).success
    ).toBe(true);

    expect(
      ManualPaymentSubmitSchema.safeParse({
        orderNumber: "ORD-2026-1234",
        method: "CRYPTO",
        transactionId: "TID99887766",
        senderName: "Ali Khan",
      }).success
    ).toBe(false);

    expect(
      ManualPaymentReviewSchema.safeParse({
        submissionId: "sub-1",
        decision: "REJECTED",
        adminNote: "",
      }).success
    ).toBe(false);

    expect(
      ManualPaymentReviewSchema.safeParse({
        submissionId: "sub-1",
        decision: "VERIFIED",
        adminNote: "",
      }).success
    ).toBe(true);
  });
});
