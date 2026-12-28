import { describe, it, expect } from "vitest";
import {
  generateEmailVerificationToken,
  generateSixDigitCode,
  hashOtp,
  isSessionVersionValid,
  verifyOtpHash,
} from "@/lib/security-auth";

describe("security-auth helpers", () => {
  it("generates 6-digit OTPs and verifies SHA-256 hashes in constant time", () => {
    const code = generateSixDigitCode();
    expect(code).toMatch(/^\d{6}$/);
    const hashed = hashOtp(code);
    expect(hashed).not.toBe(code);
    expect(verifyOtpHash(code, hashed)).toBe(true);
    expect(verifyOtpHash("000000", hashed)).toBe(code === "000000");
  });

  it("generates 64-char hex email verification tokens", () => {
    const t1 = generateEmailVerificationToken();
    const t2 = generateEmailVerificationToken();
    expect(t1).toMatch(/^[a-f0-9]{64}$/);
    expect(t1).not.toBe(t2);
  });

  it("invalidates sessions when DB sessionVersion increments", () => {
    expect(isSessionVersionValid(1, 1)).toBe(true);
    expect(isSessionVersionValid(1, 2)).toBe(false);
    expect(isSessionVersionValid(undefined, 1)).toBe(true);
    expect(isSessionVersionValid(undefined, 2)).toBe(false);
  });
});
