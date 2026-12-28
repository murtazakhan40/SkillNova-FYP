import { describe, it, expect } from "vitest";
import {
  SafetyReportSchema,
  getSafetyCategoryLabel,
  sanitizeLocalPageUrl,
} from "@/lib/safety";

describe("safety helpers", () => {
  it("validates SafetyReportSchema and rejects too-short reports", () => {
    expect(
      SafetyReportSchema.safeParse({
        category: "BULLYING",
        description: "A user posted an unkind message in lesson Q&A.",
      }).success
    ).toBe(true);
    expect(
      SafetyReportSchema.safeParse({
        category: "OTHER",
        description: "short",
      }).success
    ).toBe(false);
  });

  it("sanitizes pageUrl to prevent open/external URLs", () => {
    expect(sanitizeLocalPageUrl("/dashboard/student")).toBe("/dashboard/student");
    expect(sanitizeLocalPageUrl("//evil.com")).toBeNull();
    expect(sanitizeLocalPageUrl("https://evil.com")).toBeNull();
    expect(sanitizeLocalPageUrl(null)).toBeNull();
  });

  it("returns readable category labels", () => {
    expect(getSafetyCategoryLabel("PRIVACY")).toBe("Privacy / Data Concern");
    expect(getSafetyCategoryLabel("UNSAFE_BEHAVIOR")).toBe("Unsafe Behavior");
  });
});
