import { describe, expect, it } from "vitest";
import { isSafePaperUrl, validatePastPaperInput } from "../../src/lib/past-papers";

describe("Class 10 permission-verified past papers helpers", () => {
  it("allows only safe https:// or relative / paper links", () => {
    expect(isSafePaperUrl("https://example.edu/paper.pdf")).toBe(true);
    expect(isSafePaperUrl("/school-education/class-10")).toBe(true);
    expect(isSafePaperUrl("javascript:alert(1)")).toBe(false);
    expect(isSafePaperUrl("//evil.com/paper.pdf")).toBe(false);
    expect(isSafePaperUrl("http://insecure.com/paper.pdf")).toBe(false);
  });

  it("blocks papers without explicit copyright/permission confirmation", () => {
    const res = validatePastPaperInput({
      title: "Math Paper 2025",
      boardName: "FBISE",
      year: 2025,
      fileUrl: "https://example.edu/paper.pdf",
      permissionConfirmed: false,
      permissionSource: "Written permission",
    });
    expect(res.valid).toBe(false);
    expect(res.error).toMatch(/permission/i);
  });

  it("accepts properly permission-verified papers", () => {
    const res = validatePastPaperInput({
      title: "Math Original Model Paper",
      boardName: "SkillNova Original",
      year: 2026,
      fileUrl: "https://skillnova.edu/papers/math-2026.pdf",
      permissionConfirmed: true,
      permissionSource: "SkillNova Academy Original Content (Owned)",
    });
    expect(res.valid).toBe(true);
  });
});
