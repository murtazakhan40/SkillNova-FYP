import { describe, expect, it } from "vitest";
import {
  classifyTopicStatus,
  evaluateRevisionTest,
  parseQuestionOptions,
  RevisionQuestionItem,
} from "../../src/lib/class5-revision";

const SAMPLE_QUESTIONS: RevisionQuestionItem[] = [
  {
    id: "q1",
    slug: "q1",
    subjectId: "s1",
    subjectName: "Mathematics",
    topic: "Fractions",
    question: "1/2 + 1/4 = ?",
    optionsJson: JSON.stringify(["2/6", "3/4"]),
    correctIndex: 1,
    explanation: "3/4",
    language: "en-US",
    order: 1,
  },
  {
    id: "q2",
    slug: "q2",
    subjectId: "s1",
    subjectName: "Mathematics",
    topic: "Fractions",
    question: "1/2 + 1/2 = ?",
    optionsJson: JSON.stringify(["1", "2"]),
    correctIndex: 0,
    explanation: "1",
    language: "en-US",
    order: 2,
  },
  {
    id: "q3",
    slug: "q3",
    subjectId: "s2",
    subjectName: "General Science",
    topic: "Electricity",
    question: "Conductor?",
    optionsJson: JSON.stringify(["Rubber", "Copper"]),
    correctIndex: 1,
    explanation: "Copper",
    language: "en-US",
    order: 1,
  },
];

describe("Class 5 full-syllabus revision & weak-topic report helpers", () => {
  it("parses options JSON safely", () => {
    expect(parseQuestionOptions('["A","B"]')).toEqual(["A", "B"]);
    expect(parseQuestionOptions("{bad")).toEqual([]);
  });

  it("classifies topic mastery statuses correctly", () => {
    expect(classifyTopicStatus(40)).toBe("WEAK");
    expect(classifyTopicStatus(65)).toBe("NEEDS_PRACTICE");
    expect(classifyTopicStatus(90)).toBe("STRONG");
  });

  it("generates accurate score and weak-topic report", () => {
    const report = evaluateRevisionTest(SAMPLE_QUESTIONS, {
      q1: 0, // wrong
      q2: 1, // wrong
      q3: 1, // correct
    });

    expect(report.total).toBe(3);
    expect(report.correct).toBe(1);
    expect(report.percent).toBe(33);
    expect(report.weakTopics).toHaveLength(1);
    expect(report.weakTopics[0].topic).toBe("Fractions");
    expect(report.strongTopics).toHaveLength(1);
    expect(report.strongTopics[0].topic).toBe("Electricity");
  });
});
