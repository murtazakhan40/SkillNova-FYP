import { describe, expect, it } from "vitest";
import {
  computeExamBreakdown,
  formatCountdown,
  getMockExamGrade,
} from "../../src/lib/class8-mock";
import { RevisionQuestionItem } from "../../src/lib/class5-revision";

describe("Class 8 timed mock exam helpers", () => {
  it("formats countdown timer as MM:SS safely", () => {
    expect(formatCountdown(1200)).toBe("20:00");
    expect(formatCountdown(65)).toBe("01:05");
    expect(formatCountdown(0)).toBe("00:00");
    expect(formatCountdown(-5)).toBe("00:00");
  });

  it("assigns Pakistani board grades accurately", () => {
    expect(getMockExamGrade(85)).toEqual({ grade: "A+", label: "Outstanding", passed: true });
    expect(getMockExamGrade(72).grade).toBe("A");
    expect(getMockExamGrade(62).grade).toBe("B");
    expect(getMockExamGrade(45).passed).toBe(true);
    expect(getMockExamGrade(35)).toEqual({ grade: "F", label: "Needs Revision", passed: false });
  });

  it("computes exam breakdown per subject", () => {
    const questions: RevisionQuestionItem[] = [
      {
        id: "q1",
        slug: "q1",
        subjectId: "s1",
        subjectName: "Mathematics",
        topic: "Algebra",
        question: "3x+5=20",
        optionsJson: '["3","5"]',
        correctIndex: 1,
        explanation: "x=5",
        language: "en-US",
        order: 1,
      },
      {
        id: "q2",
        slug: "q2",
        subjectId: "s2",
        subjectName: "History",
        topic: "1857",
        question: "War year?",
        optionsJson: '["1857","1940"]',
        correctIndex: 0,
        explanation: "1857",
        language: "en-US",
        order: 1,
      },
    ];
    const result = computeExamBreakdown(questions, { q1: 1, q2: 1 });
    expect(result.correct).toBe(1);
    expect(result.percent).toBe(50);
    expect(result.grade).toBe("C");
    expect(result.bySubject).toHaveLength(2);
  });
});
