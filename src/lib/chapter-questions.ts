export interface ChapterQuestionItem {
  id: string;
  slug: string;
  subjectId: string;
  subjectName: string;
  groupName: string; // "Compulsory" | "Science" | "Arts"
  chapterNumber: number;
  chapterTitle: string;
  type: "MCQ" | "SHORT";
  question: string;
  optionsJson: string | null;
  correctIndex: number | null;
  modelAnswer: string;
  marks: number;
  language: string;
  order: number;
}

export interface MatricSubjectView {
  id: string;
  name: string;
  code: string;
  isCompulsory: boolean;
  groupName: string; // "Compulsory" | "Science" | "Arts"
  mcqCount: number;
  shortCount: number;
}

export function parseMcqOptions(json: string | null): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function filterMatricSubjects(
  subjects: MatricSubjectView[],
  group: "SCIENCE" | "ARTS",
  scienceElective?: "Biology" | "Computer Science"
): MatricSubjectView[] {
  return subjects.filter((s) => {
    if (s.groupName === "Compulsory") return true;
    if (group === "SCIENCE") {
      if (s.groupName !== "Science") return false;
      if (scienceElective === "Biology" && s.name === "Computer Science") return false;
      if (scienceElective === "Computer Science" && s.name === "Biology") return false;
      return true;
    }
    return s.groupName === "Arts";
  });
}

export function groupQuestionsByChapter(
  questions: ChapterQuestionItem[]
): { chapterNumber: number; chapterTitle: string; mcqs: ChapterQuestionItem[]; shorts: ChapterQuestionItem[] }[] {
  const map = new Map<
    number,
    { chapterNumber: number; chapterTitle: string; mcqs: ChapterQuestionItem[]; shorts: ChapterQuestionItem[] }
  >();

  for (const q of questions) {
    const existing = map.get(q.chapterNumber) || {
      chapterNumber: q.chapterNumber,
      chapterTitle: q.chapterTitle,
      mcqs: [],
      shorts: [],
    };
    if (q.type === "MCQ") existing.mcqs.push(q);
    else existing.shorts.push(q);
    map.set(q.chapterNumber, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.chapterNumber - b.chapterNumber);
}
