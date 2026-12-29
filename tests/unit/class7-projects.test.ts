import { describe, expect, it } from "vitest";
import {
  getProjectStatusMeta,
  isValidProjectMagicBytes,
  sanitizeProjectDisplayName,
  validateProjectFile,
} from "../../src/lib/class7-projects";

describe("Class 7 project upload security helpers", () => {
  it("allows safe document and image extensions within 10 MB", () => {
    expect(validateProjectFile("science-model.pdf", 500_000).valid).toBe(true);
    expect(validateProjectFile("poster.png", 100_000).valid).toBe(true);
    expect(validateProjectFile("malware.exe", 500).valid).toBe(false);
    expect(validateProjectFile("xss.svg", 500).valid).toBe(false);
    expect(validateProjectFile("huge.pdf", 12 * 1024 * 1024).valid).toBe(false);
  });

  it("verifies magic bytes for PDF and PNG files", () => {
    expect(isValidProjectMagicBytes(Buffer.from("%PDF-1.7 test"), ".pdf")).toBe(true);
    expect(isValidProjectMagicBytes(Buffer.from("FAKE"), ".pdf")).toBe(false);
    expect(
      isValidProjectMagicBytes(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ".png")
    ).toBe(true);
  });

  it("sanitizes display filenames safely against path traversal", () => {
    expect(sanitizeProjectDisplayName("../../evil/my project?.pdf")).toBe("my project_.pdf");
  });

  it("returns friendly status metadata", () => {
    expect(getProjectStatusMeta("FEEDBACK_GIVEN").label).toBe("Feedback Given");
    expect(getProjectStatusMeta("RESUBMIT_REQUESTED").label).toBe("Resubmit Requested");
    expect(getProjectStatusMeta("SUBMITTED").label).toBe("Submitted");
  });
});
