import { describe, it, expect } from "vitest";
import {
  GenerateFeeInvoiceSchema,
  calculateNetFee,
  isFeeOverdue,
} from "@/lib/school-fees";

describe("school-fees helpers", () => {
  it("calculates net fee after discount safely", () => {
    expect(calculateNetFee(3000, 500)).toBe(2500);
    expect(calculateNetFee(3000, 5000)).toBe(0);
    expect(calculateNetFee(3000, -100)).toBe(3000);
  });

  it("detects overdue unpaid invoices accurately", () => {
    const now = new Date("2026-12-20T00:00:00Z");
    expect(isFeeOverdue(new Date("2026-12-10T00:00:00Z"), "UNPAID", now)).toBe(true);
    expect(isFeeOverdue(new Date("2026-12-10T00:00:00Z"), "PAID", now)).toBe(false);
    expect(isFeeOverdue(new Date("2026-12-10T00:00:00Z"), "PENDING_VERIFICATION", now)).toBe(false);
    expect(isFeeOverdue(new Date("2026-12-25T00:00:00Z"), "UNPAID", now)).toBe(false);
  });

  it("validates GenerateFeeInvoiceSchema", () => {
    expect(
      GenerateFeeInvoiceSchema.safeParse({
        studentEmail: "s@example.com",
        studentName: "Ali",
        className: "Class 9",
        billingMonth: "2026-12",
        baseAmount: 2500,
        discountAmount: 500,
        dueDate: "2026-12-10",
      }).success
    ).toBe(true);
    expect(
      GenerateFeeInvoiceSchema.safeParse({
        studentEmail: "s@example.com",
        studentName: "Ali",
        className: "Class 9",
        billingMonth: "Dec 2026",
        baseAmount: 2500,
        dueDate: "2026-12-10",
      }).success
    ).toBe(false);
  });
});
