import { describe, it, expect } from "vitest";
import {
  AdmissionApplicationSchema,
  AdmissionReviewSchema,
  canAccessAdmissionDocument,
  hasValidMagicBytes,
  isAdmissionRequired,
  isValidCnicOrBForm,
  normalizeCnicOrBForm,
  sanitizeAdmissionFileName,
} from "@/lib/admissions";

describe("admissions helpers", () => {
  it("requires admission only for ONLINE and PRACTICAL courses", () => {
    expect(isAdmissionRequired("ONLINE")).toBe(true);
    expect(isAdmissionRequired("practical")).toBe(true);
    expect(isAdmissionRequired("RECORDED")).toBe(false);
    expect(isAdmissionRequired(null)).toBe(false);
  });

  it("validates and normalizes Pakistani CNIC / B-Form numbers", () => {
    expect(normalizeCnicOrBForm("1234512345671")).toBe("12345-1234567-1");
    expect(normalizeCnicOrBForm("12345-1234567-1")).toBe("12345-1234567-1");
    expect(isValidCnicOrBForm("12345-1234567-1")).toBe(true);
    expect(isValidCnicOrBForm("12345-12345")).toBe(false);
    expect(normalizeCnicOrBForm("abc")).toBeNull();
  });

  it("sanitizes filenames and blocks path traversal characters", () => {
    expect(sanitizeAdmissionFileName("../../etc/passwd")).toBe("passwd");
    expect(sanitizeAdmissionFileName("my cnic (front)!.pdf")).toBe("my_cnic_front_.pdf");
  });

  it("verifies file magic bytes for PDF, PNG, JPEG, and WebP", () => {
    const pdf = Buffer.from("%PDF-1.7 hello world");
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]);
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const webp = Buffer.from("RIFF1234WEBP");
    const fakePdf = Buffer.from("not a real pdf file!");

    expect(hasValidMagicBytes(pdf, "application/pdf")).toBe(true);
    expect(hasValidMagicBytes(png, "image/png")).toBe(true);
    expect(hasValidMagicBytes(jpg, "image/jpeg")).toBe(true);
    expect(hasValidMagicBytes(webp, "image/webp")).toBe(true);
    expect(hasValidMagicBytes(fakePdf, "application/pdf")).toBe(false);
  });

  it("restricts private document access to owner and ADMIN only", () => {
    const app = { userId: "student-1" };
    expect(canAccessAdmissionDocument({ id: "student-1", role: "STUDENT" }, app)).toBe(true);
    expect(canAccessAdmissionDocument({ id: "admin-1", role: "ADMIN" }, app)).toBe(true);
    expect(canAccessAdmissionDocument({ id: "student-2", role: "STUDENT" }, app)).toBe(false);
    expect(canAccessAdmissionDocument({ id: "trainer-1", role: "TRAINER" }, app)).toBe(false);
    expect(canAccessAdmissionDocument(null, app)).toBe(false);
  });

  it("enforces guardian details and consent for under-18 applicants", () => {
    const minorMissingConsent = AdmissionApplicationSchema.safeParse({
      courseId: "c1",
      fullName: "Ali Khan",
      phone: "03001234567",
      idType: "B_FORM",
      idNumber: "12345-1234567-1",
      city: "Peshawar",
      educationLevel: "Matric / O-Levels",
      age: 15,
      parentName: "Tariq Khan",
      parentEmail: "tariq@example.com",
      parentPhone: "03011234567",
      parentConsentGiven: false,
    });
    expect(minorMissingConsent.success).toBe(false);

    const minorValid = AdmissionApplicationSchema.safeParse({
      courseId: "c1",
      fullName: "Ali Khan",
      phone: "03001234567",
      idType: "B_FORM",
      idNumber: "12345-1234567-1",
      city: "Peshawar",
      educationLevel: "Matric / O-Levels",
      age: 15,
      parentName: "Tariq Khan",
      parentEmail: "tariq@example.com",
      parentPhone: "03011234567",
      parentConsentGiven: true,
    });
    expect(minorValid.success).toBe(true);
  });

  it("allows 18+ applicants without guardian consent", () => {
    const adultValid = AdmissionApplicationSchema.safeParse({
      courseId: "c1",
      fullName: "Sara Ahmed",
      phone: "03001234567",
      idType: "CNIC",
      idNumber: "1234512345671",
      city: "Lahore",
      educationLevel: "Undergraduate / Bachelor's",
      age: 21,
      parentConsentGiven: false,
    });
    expect(adultValid.success).toBe(true);
  });

  it("requires a reason when admin rejects an application", () => {
    expect(
      AdmissionReviewSchema.safeParse({
        applicationId: "app-1",
        decision: "REJECTED",
        adminNote: "",
      }).success
    ).toBe(false);

    expect(
      AdmissionReviewSchema.safeParse({
        applicationId: "app-1",
        decision: "REJECTED",
        adminNote: "CNIC scan is blurry, please re-upload.",
      }).success
    ).toBe(true);

    expect(
      AdmissionReviewSchema.safeParse({
        applicationId: "app-1",
        decision: "APPROVED",
        adminNote: "",
      }).success
    ).toBe(true);
  });
});
