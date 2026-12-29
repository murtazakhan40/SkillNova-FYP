import { describe, expect, it } from "vitest";
import {
  CLASS12_REVISION_PLAN,
  ENTRY_TEST_GUIDES,
  computeExamCountdown,
  computeRevisionPercent,
} from "../../src/lib/class12-prep";

describe("Class 12 countdown, revision plan & entry test helpers", () => {
  it("computes exam countdown parts accurately", () => {
    const now = new Date("2027-05-14T09:00:00").getTime();
    expect(computeExamCountdown("2027-05-15", now)).toEqual({
      days: 1,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: false,
    });
    expect(computeExamCountdown("2027-05-10", now).isPast).toBe(true);
  });

  it("includes revision phases and all 5 university entry test tracks", () => {
    expect(CLASS12_REVISION_PLAN.length).toBeGreaterThanOrEqual(5);
    expect(ENTRY_TEST_GUIDES.map((g) => g.groupName)).toEqual([
      "Pre-Medical",
      "Pre-Engineering",
      "ICS",
      "I.Com",
      "FA",
    ]);
  });

  it("computes revision completion percent safely", () => {
    expect(computeRevisionPercent(["a", "a", "b"], 4)).toBe(50);
    expect(computeRevisionPercent([], 0)).toBe(0);
  });
});
