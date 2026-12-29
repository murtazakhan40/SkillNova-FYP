import { describe, expect, it } from "vitest";
import {
  ChapterQuestionItem,
  MatricSubjectView,
  filterMatricSubjects,
  groupQuestionsByChapter,
  parseMcqOptions,
} from "../../src/lib/chapter-questions";

describe("Class 9 chapter-wise MCQs & short questions helpers", () => {
  const subjects: MatricSubjectView[] = [
    { id: "1", name: "English", code: "C9_ENG", isCompulsory: true, groupName: "Compulsory", mcqCount: 1, shortCount: 1 },
    { id: "2", name: "Biology", code: "C9_BIO", isCompulsory: false, groupName: "Science", mcqCount: 1, shortCount: 1 },
    { id: "3", name: "Computer Science", code: "C9_CS", isCompulsory: false, groupName: "Science", mcqCount: 1, shortCount: 1 },
    { id: "4", name: "Civics", code: "C9_CIV", isCompulsory: false, groupName: "Arts", mcqCount: 1, shortCount: 1 },
  ];

  it("filters subjects by Science (Biology or Computer Science) vs Arts", () => {
    expect(filterMatricSubjects(subjects, "SCIENCE", "Biology").map((s) => s.name)).toEqual([
      "English",
      "Biology",
    ]);
    expect(filterMatricSubjects(subjects, "SCIENCE", "Computer Science").map((s) => s.name)).toEqual([
      "English",
      "Computer Science",
    ]);
    expect(filterMatricSubjects(subjects, "ARTS").map((s) => s.name)).toEqual([
      "English",
      "Civics",
    ]);
  });

  it("parses MCQ options safely", () => {
    expect(parseMcqOptions('["A","B"]')).toEqual(["A", "B"]);
    expect(parseMcqOptions(null)).toEqual([]);
    expect(parseMcqOptions("{broken")).toEqual([]);
  });

  it("groups chapter questions cleanly into MCQs and Short Questions", () => {
    const items: ChapterQuestionItem[] = [
      {
        id: "q1",
        slug: "q1",
        subjectId: "1",
        subjectName: "Physics",
        groupName: "Science",
        chapterNumber: 1,
        chapterTitle: "Measurement",
        type: "MCQ",
        question: "SI unit?",
        optionsJson: '["kg","g"]',
        correctIndex: 0,
        modelAnswer: "kg",
        marks: 1,
        language: "en-US",
        order: 1,
      },
      {
        id: "q2",
        slug: "q2",
        subjectId: "1",
        subjectName: "Physics",
        groupName: "Science",
        chapterNumber: 1,
        chapterTitle: "Measurement",
        type: "SHORT",
        question: "Define base units.",
        optionsJson: null,
        correctIndex: null,
        modelAnswer: "Fundamental units.",
        marks: 2,
        language: "en-US",
        order: 2,
      },
    ];
    const grouped = groupQuestionsByChapter(items);
    expect(grouped).toHaveLength(1);
    expect(grouped[0].mcqs).toHaveLength(1);
    expect(grouped[0].shorts).toHaveLength(1);
  });
});
