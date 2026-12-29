import { describe, it, expect } from "vitest";
import {
  buildAdminOtpEmail,
  buildVerificationEmail,
  escapeHtml,
  sendEmail,
} from "@/lib/mailer";

describe("mailer helpers", () => {
  it("escapes HTML safely to prevent email injection", () => {
    expect(escapeHtml('<script>"x"&\'y\'</script>')).toBe(
      "&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;"
    );
  });

  it("builds verification and admin OTP emails cleanly", () => {
    const v = buildVerificationEmail("https://smwa.edu.pk/verify-email?token=abc");
    expect(v.subject).toContain("SMWA");
    expect(v.html).toContain("Verify Email");

    const o = buildAdminOtpEmail("123456");
    expect(o.html).toContain("123456");
    expect(o.text).toContain("10 minutes");
  });

  it("rejects invalid recipient addresses and reports missing provider config safely", async () => {
    const bad = await sendEmail({
      to: "not-an-email",
      subject: "Test",
      html: "<p>Test</p>",
      text: "Test",
    });
    expect(bad).toEqual({ delivered: false, reason: "INVALID_RECIPIENT" });

    const prevKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    const unconf = await sendEmail({
      to: "student@smwa.edu.pk",
      subject: "Test",
      html: "<p>Test</p>",
      text: "Test",
    });
    expect(unconf).toEqual({ delivered: false, reason: "EMAIL_NOT_CONFIGURED" });
    if (prevKey) process.env.RESEND_API_KEY = prevKey;
  });
});
