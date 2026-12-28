import { describe, it, expect } from "vitest";
import {
  COURSE_LEARNING_TYPES,
  LEARNING_TYPE_META,
  getLearningTypeMeta,
  isValidLearningType,
  normalizeLearningType,
} from "@/lib/course-types";

describe("course-types helper", () => {
  it("defines the three supported learning types", () => {
    expect(COURSE_LEARNING_TYPES).toEqual(["ONLINE", "RECORDED", "PRACTICAL"]);
  });

  it("maps each learning type to its dedicated route", () => {
    expect(LEARNING_TYPE_META.ONLINE.href).toBe("/online-courses");
    expect(LEARNING_TYPE_META.RECORDED.href).toBe("/recorded-courses");
    expect(LEARNING_TYPE_META.PRACTICAL.href).toBe("/practical-courses");
  });

  it("validates learning types case-insensitively", () => {
    expect(isValidLearningType("ONLINE")).toBe(true);
    expect(isValidLearningType("online")).toBe(true);
    expect(isValidLearningType("  recorded ")).toBe(true);
    expect(isValidLearningType("Practical")).toBe(true);
    expect(isValidLearningType("HYBRID")).toBe(false);
    expect(isValidLearningType("")).toBe(false);
    expect(isValidLearningType(null)).toBe(false);
    expect(isValidLearningType(undefined)).toBe(false);
  });

  it("normalizes unknown or missing values to RECORDED by default", () => {
    expect(normalizeLearningType("online")).toBe("ONLINE");
    expect(normalizeLearningType("PRACTICAL")).toBe("PRACTICAL");
    expect(normalizeLearningType("invalid")).toBe("RECORDED");
    expect(normalizeLearningType(null)).toBe("RECORDED");
    expect(normalizeLearningType(undefined)).toBe("RECORDED");
    expect(normalizeLearningType("invalid", "ONLINE")).toBe("ONLINE");
  });

  it("returns metadata for valid and fallback values", () => {
    expect(getLearningTypeMeta("ONLINE").badgeText).toBe("Online Live");
    expect(getLearningTypeMeta("RECORDED").badgeText).toBe("Recorded");
    expect(getLearningTypeMeta("PRACTICAL").badgeText).toBe("Practical Lab");
    expect(getLearningTypeMeta("unknown").value).toBe("RECORDED");
  });
});
