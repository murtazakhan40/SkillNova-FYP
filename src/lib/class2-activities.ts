export interface MatchingPair {
  id: string;
  left: string;
  right: string;
  emoji?: string;
}

export interface MatchingPayload {
  pairs: MatchingPair[];
}

export interface TapAnswerPayload {
  emoji: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint?: string;
}

export interface ClassTwoActivityItem {
  id: string;
  slug: string;
  type: "MATCHING" | "TAP_ANSWER";
  title: string;
  prompt: string;
  language: string;
  payloadJson: string;
  order: number;
}

export interface ClassTwoSubjectItem {
  id: string;
  name: string;
  code: string;
  activities: ClassTwoActivityItem[];
}

export function parseMatchingPayload(json: string): MatchingPayload {
  try {
    const parsed = JSON.parse(json) as Partial<MatchingPayload>;
    if (!Array.isArray(parsed.pairs)) return { pairs: [] };
    return {
      pairs: parsed.pairs.filter(
        (p): p is MatchingPair =>
          !!p && typeof p.id === "string" && typeof p.left === "string" && typeof p.right === "string"
      ),
    };
  } catch {
    return { pairs: [] };
  }
}

export function parseTapAnswerPayload(json: string): TapAnswerPayload | null {
  try {
    const parsed = JSON.parse(json) as Partial<TapAnswerPayload>;
    if (
      typeof parsed.question !== "string" ||
      !Array.isArray(parsed.options) ||
      typeof parsed.correctIndex !== "number"
    ) {
      return null;
    }
    return {
      emoji: typeof parsed.emoji === "string" ? parsed.emoji : "🎯",
      question: parsed.question,
      options: parsed.options.map(String),
      correctIndex: parsed.correctIndex,
      hint: typeof parsed.hint === "string" ? parsed.hint : undefined,
    };
  } catch {
    return null;
  }
}

export function isPairMatch(leftId: string, rightId: string): boolean {
  return Boolean(leftId && rightId && leftId === rightId);
}

export function evaluateTapAnswer(selectedIndex: number, correctIndex: number): boolean {
  return selectedIndex === correctIndex;
}

export function computeActivityStars(solvedIds: string[], totalCount: number): {
  completed: number;
  total: number;
  percent: number;
} {
  const safeTotal = Math.max(0, totalCount);
  const completed = Math.min(safeTotal, new Set(solvedIds).size);
  const percent = safeTotal === 0 ? 0 : Math.round((completed / safeTotal) * 100);
  return { completed, total: safeTotal, percent };
}

/**
 * Deterministic right-column shuffle so SSR and client hydration always agree
 * while keeping answers visually mixed from the left column.
 */
export function orderRightColumnPairs(pairs: MatchingPair[]): MatchingPair[] {
  if (pairs.length <= 1) return [...pairs];
  const result = [...pairs];
  // Rotate and swap pairs predictably so nothing sits straight across
  const rotated = [...result.slice(1), result[0]];
  if (rotated.length >= 4) {
    [rotated[1], rotated[3]] = [rotated[3], rotated[1]];
  }
  return rotated;
}
