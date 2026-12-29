import { describe, it, expect } from "vitest";
import {
  buildWhatsAppHref,
  EMPTY_ACADEMY_PROFILE,
  hasContactDetails,
  sanitizeOptionalText,
  sanitizePublicUrl,
} from "@/lib/academy-profile";

describe("academy-profile helpers", () => {
  it("hides contact section when all fields are empty", () => {
    expect(hasContactDetails(EMPTY_ACADEMY_PROFILE)).toBe(false);
    expect(
      hasContactDetails({ ...EMPTY_ACADEMY_PROFILE, phone: "+92 300 0000000" })
    ).toBe(true);
  });

  it("sanitizes optional text and safe photo URLs", () => {
    expect(sanitizeOptionalText("   ")).toBeNull();
    expect(sanitizeOptionalText("  Main Campus  ")).toBe("Main Campus");
    expect(sanitizePublicUrl("/images/campus.jpg")).toBe("/images/campus.jpg");
    expect(sanitizePublicUrl("https://example.com/photo.jpg")).toBe(
      "https://example.com/photo.jpg"
    );
    expect(sanitizePublicUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizePublicUrl("data:image/svg+xml,<svg/>")).toBeNull();
  });

  it("builds safe WhatsApp links from phone numbers", () => {
    expect(buildWhatsAppHref("+92 300-1234567")).toBe("https://wa.me/923001234567");
    expect(buildWhatsAppHref("123")).toBeNull();
    expect(buildWhatsAppHref("")).toBeNull();
  });
});
