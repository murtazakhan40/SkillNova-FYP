export const CLASS4_SUBJECT_ORDER = [
  "English",
  "Urdu",
  "Mathematics",
  "General Science",
  "Social Studies",
  "Islamiat",
  "Nazra Quran",
] as const;

export interface MathStep {
  title: string;
  detail: string;
  equation?: string;
}

export interface MathProblemItem {
  id: string;
  slug: string;
  topic: string;
  title: string;
  question: string;
  stepsJson: string;
  answer: string;
  answerHint: string | null;
  difficulty: string;
  order: number;
}

export interface ClassFourSubjectSummary {
  id: string;
  name: string;
  code: string;
  description: string | null;
}

export function parseMathSteps(json: string): MathStep[] {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is MathStep =>
        !!s && typeof s.title === "string" && typeof s.detail === "string"
    );
  } catch {
    return [];
  }
}

export function normalizeMathAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/cm$/i, "")
    .replace(/,/g, "");
}

export function isMathAnswerCorrect(userAnswer: string, expectedAnswer: string): boolean {
  const normUser = normalizeMathAnswer(userAnswer);
  const normExpected = normalizeMathAnswer(expectedAnswer);
  if (!normUser || !normExpected) return false;
  return normUser === normExpected;
}

export function computeMathProgress(solvedIds: string[], totalCount: number): {
  completed: number;
  total: number;
  percent: number;
} {
  const safeTotal = Math.max(0, totalCount);
  const completed = Math.min(safeTotal, new Set(solvedIds).size);
  const percent = safeTotal === 0 ? 0 : Math.round((completed / safeTotal) * 100);
  return { completed, total: safeTotal, percent };
}
