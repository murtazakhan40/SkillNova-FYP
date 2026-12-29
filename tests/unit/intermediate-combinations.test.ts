import { describe, expect, it } from "vitest";
import {
  getPresetsForGroup,
  validateElectiveSelection,
} from "../../src/lib/intermediate-combinations";

describe("Intermediate subject-combination helpers (Class 11 & 12)", () => {
  it("returns presets for Pre-Medical, Pre-Engineering, ICS, I.Com, and FA", () => {
    expect(getPresetsForGroup("INTER_PRE_MED")[0].electiveNames).toEqual([
      "Biology",
      "Physics",
      "Chemistry",
    ]);
    expect(getPresetsForGroup("INTER_PRE_ENG")[0].electiveNames).toEqual([
      "Mathematics",
      "Physics",
      "Chemistry",
    ]);
    expect(getPresetsForGroup("INTER_ICS").length).toBeGreaterThan(0);
    expect(getPresetsForGroup("INTER_ICOM").length).toBeGreaterThan(0);
    expect(getPresetsForGroup("INTER_FA").length).toBeGreaterThanOrEqual(2);
  });

  it("enforces exactly 3 unique elective subjects", () => {
    expect(validateElectiveSelection(["Physics", "Chemistry", "Biology"]).valid).toBe(true);
    expect(validateElectiveSelection(["Physics", "Physics", "Biology"]).valid).toBe(false);
    expect(validateElectiveSelection(["Physics", "Chemistry"]).valid).toBe(false);
  });
});
