import { describe, expect, it } from "vitest";
import {
  computeReadingStars,
  countPassageWords,
  parseWordList,
} from "../../src/lib/class3-reading";

describe("Class 3 reading practice helpers", () => {
  it("parses valid word lists and returns empty array for broken JSON", () => {
    const parsed = parseWordList(
      JSON.stringify([
        { word: "shade", meaning: "Cool place from sunlight", pronunciation: "shayd" },
        { invalid: true },
      ])
    );
    expect(parsed).toHaveLength(1);
    expect(parsed[0].word).toBe("shade");
    expect(parseWordList("{bad")).toEqual([]);
  });

  it("counts words cleanly ignoring extra spaces", () => {
    expect(countPassageWords("  Sara walks   to the park. ")).toBe(5);
    expect(countPassageWords("   ")).toBe(0);
  });

  it("computes reading star progress safely", () => {
    expect(computeReadingStars(["p1", "p1", "p2"], 4)).toEqual({
      completed: 2,
      total: 4,
      percent: 50,
    });
    expect(computeReadingStars([], 0)).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
    });
  });
});
