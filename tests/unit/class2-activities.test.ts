import { describe, expect, it } from "vitest";
import {
  computeActivityStars,
  evaluateTapAnswer,
  isPairMatch,
  orderRightColumnPairs,
  parseMatchingPayload,
  parseTapAnswerPayload,
} from "../../src/lib/class2-activities";

describe("Class 2 matching & tap-the-answer helpers", () => {
  it("parses valid matching payload and rejects malformed JSON safely", () => {
    const valid = parseMatchingPayload(
      JSON.stringify({ pairs: [{ id: "a", left: "2 + 3", right: "5" }] })
    );
    expect(valid.pairs).toHaveLength(1);
    expect(parseMatchingPayload("{broken")).toEqual({ pairs: [] });
  });

  it("parses valid tap-the-answer payload and returns null on invalid data", () => {
    const valid = parseTapAnswerPayload(
      JSON.stringify({
        emoji: "🔢",
        question: "What is 10 - 4?",
        options: ["5", "6", "7"],
        correctIndex: 1,
      })
    );
    expect(valid?.options[1]).toBe("6");
    expect(parseTapAnswerPayload("invalid")).toBeNull();
  });

  it("evaluates matching pairs and tap answers accurately", () => {
    expect(isPairMatch("sum5", "sum5")).toBe(true);
    expect(isPairMatch("sum5", "sum8")).toBe(false);
    expect(evaluateTapAnswer(2, 2)).toBe(true);
    expect(evaluateTapAnswer(0, 2)).toBe(false);
  });

  it("orders right-column matching options deterministically without straight alignment", () => {
    const pairs = [
      { id: "1", left: "A", right: "1" },
      { id: "2", left: "B", right: "2" },
      { id: "3", left: "C", right: "3" },
      { id: "4", left: "D", right: "4" },
    ];
    const mixed = orderRightColumnPairs(pairs);
    expect(mixed).toHaveLength(4);
    expect(mixed[0].id).not.toBe("1");
    expect(mixed).toEqual(orderRightColumnPairs(pairs)); // deterministic for SSR
  });

  it("computes star progress safely", () => {
    expect(computeActivityStars(["a", "a", "b"], 6)).toEqual({
      completed: 2,
      total: 6,
      percent: 33,
    });
    expect(computeActivityStars([], 0)).toEqual({
      completed: 0,
      total: 0,
      percent: 0,
    });
  });
});
