import { describe, expect, it } from "vitest";
import {
  CLASS4_SUBJECT_ORDER,
  computeMathProgress,
  isMathAnswerCorrect,
  normalizeMathAnswer,
  parseMathSteps,
} from "../../src/lib/class4-math";

describe("Class 4 step-by-step math helpers", () => {
  it("lists all 7 required Class 4 subjects in order", () => {
    expect(CLASS4_SUBJECT_ORDER).toEqual([
      "English",
      "Urdu",
      "Mathematics",
      "General Science",
      "Social Studies",
      "Islamiat",
      "Nazra Quran",
    ]);
  });

  it("normalizes and checks math answers accurately including fractions and cm", () => {
    expect(normalizeMathAnswer(" 26 cm ")).toBe("26");
    expect(isMathAnswerCorrect(" 26 cm ", "26")).toBe(true);
    expect(isMathAnswerCorrect("3 / 4", "3/4")).toBe(true);
    expect(isMathAnswerCorrect("582", "583")).toBe(false);
    expect(isMathAnswerCorrect("", "583")).toBe(false);
  });

  it("parses valid step arrays and returns empty on invalid JSON", () => {
    const steps = parseMathSteps(
      JSON.stringify([{ title: "Step 1", detail: "Add ones", equation: "8+5=13" }])
    );
    expect(steps).toHaveLength(1);
    expect(steps[0].equation).toBe("8+5=13");
    expect(parseMathSteps("not-json")).toEqual([]);
  });

  it("computes math progress safely", () => {
    expect(computeMathProgress(["a", "a", "b"], 8)).toEqual({
      completed: 2,
      total: 8,
      percent: 25,
    });
    expect(computeMathProgress([], 0)).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
    });
  });
});
