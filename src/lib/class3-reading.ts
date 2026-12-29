export interface WordListItem {
  word: string;
  meaning: string;
  pronunciation?: string;
}

export interface ClassThreePassageItem {
  id: string;
  slug: string;
  title: string;
  passageText: string;
  wordListJson: string;
  language: string;
  difficulty: string;
  emoji: string;
  order: number;
}

export interface ClassThreeSubjectItem {
  id: string;
  name: string;
  code: string;
  passages: ClassThreePassageItem[];
}

export function parseWordList(json: string): WordListItem[] {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is WordListItem =>
        !!item && typeof item.word === "string" && typeof item.meaning === "string"
    );
  } catch {
    return [];
  }
}

export function countPassageWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function computeReadingStars(doneIds: string[], totalCount: number): {
  completed: number;
  total: number;
  percent: number;
} {
  const safeTotal = Math.max(0, totalCount);
  const completed = Math.min(safeTotal, new Set(doneIds).size);
  const percent = safeTotal === 0 ? 0 : Math.round((completed / safeTotal) * 100);
  return { completed, total: safeTotal, percent };
}
