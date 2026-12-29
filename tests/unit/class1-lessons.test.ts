import { describe, expect, it } from "vitest";
import {
  CLASS1_SUBJECT_ORDER,
  computeStarsProgress,
  getAudioLanguageLabel,
  getCardThemeStyle,
  isRtlAudioLanguage,
} from "../../src/lib/class1-lessons";

describe("Class 1 picture & audio lessons helpers", () => {
  it("lists all 6 required Class 1 subjects in order", () => {
    expect(CLASS1_SUBJECT_ORDER).toEqual([
      "English",
      "Urdu",
      "Mathematics",
      "General Knowledge",
      "Islamiat",
      "Nazra Quran",
    ]);
  });

  it("detects RTL languages for Urdu and Arabic audio", () => {
    expect(isRtlAudioLanguage("ur-PK")).toBe(true);
    expect(isRtlAudioLanguage("ar-SA")).toBe(true);
    expect(isRtlAudioLanguage("en-US")).toBe(false);
  });

  it("returns friendly labels for each audio language", () => {
    expect(getAudioLanguageLabel("ur-PK")).toBe("Urdu Audio");
    expect(getAudioLanguageLabel("ar-SA")).toBe("Arabic Recitation");
    expect(getAudioLanguageLabel("en-US")).toBe("English Audio");
  });

  it("falls back safely to blue theme for unknown theme names", () => {
    expect(getCardThemeStyle("unknown")).toEqual(getCardThemeStyle("blue"));
  });

  it("computes star progress safely without exceeding total or dividing by zero", () => {
    expect(computeStarsProgress(["a", "a", "b"], 4)).toEqual({
      completed: 2,
      total: 4,
      percent: 50,
    });
    expect(computeStarsProgress([], 0)).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
    });
  });
});
