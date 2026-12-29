import { RevisionQuestionItem } from "./class5-revision";

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getMockExamGrade(percent: number): {
  grade: string;
  label: string;
  passed: boolean;
} {
  if (percent >= 80) return { grade: "A+", label: "Outstanding", passed: true };
  if (percent >= 70) return { grade: "A", label: "Excellent", passed: true };
  if (percent >= 60) return { grade: "B", label: "Very Good", passed: true };
  if (percent >= 50) return { grade: "C", label: "Good", passed: true };
  if (percent >= 40) return { grade: "D", label: "Pass", passed: true };
  return { grade: "F", label: "Needs Revision", passed: false };
}

export interface SubjectBreakdown {
  subjectName: string;
  correct: number;
  total: number;
  percent: number;
}

export function computeExamBreakdown(
  questions: RevisionQuestionItem[],
  answers: Record<string, number>
): {
  correct: number;
  total: number;
  percent: number;
  grade: string;
  label: string;
  passed: boolean;
  bySubject: SubjectBreakdown[];
} {
  let correct = 0;
  const map = new Map<string, { correct: number; total: number }>();

  for (const q of questions) {
    const ok = answers[q.id] === q.correctIndex;
    if (ok) correct += 1;
    const prev = map.get(q.subjectName) || { correct: 0, total: 0 };
    prev.total += 1;
    if (ok) prev.correct += 1;
    map.set(q.subjectName, prev);
  }

  const total = questions.length;
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  const gradeInfo = getMockExamGrade(percent);

  const bySubject: SubjectBreakdown[] = Array.from(map.entries())
    .map(([subjectName, s]) => ({
      subjectName,
      correct: s.correct,
      total: s.total,
      percent: s.total === 0 ? 0 : Math.round((s.correct / s.total) * 100),
    }))
    .sort((a, b) => a.subjectName.localeCompare(b.subjectName));

  return {
    correct,
    total,
    percent,
    ...gradeInfo,
    bySubject,
  };
}
