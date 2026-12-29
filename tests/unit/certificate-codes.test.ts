import { describe, expect, it } from "vitest";
import {
  generateSecureCertificateCode,
  isValidCertificateCodeFormat,
} from "../../src/lib/certificates";

describe("SMWA certificate codes & legacy SN- verification compatibility", () => {
  it("generates new certificate codes starting with SMWA-2026-", () => {
    const code = generateSecureCertificateCode();
    expect(code).toMatch(/^SMWA-2026-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/);
  });

  it("accepts both new SMWA- codes and legacy SN- codes during verification", () => {
    expect(isValidCertificateCodeFormat("SMWA-2026-AB12-CD34-EF56")).toBe(true);
    expect(isValidCertificateCodeFormat("SN-2026-X89J21")).toBe(true);
    expect(isValidCertificateCodeFormat("SN-2026-1234-5678-90AB")).toBe(true);
    expect(isValidCertificateCodeFormat("INVALID-CODE")).toBe(false);
  });
});
