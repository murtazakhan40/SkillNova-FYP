export interface ClassOneLessonItem {
  id: string;
  slug: string;
  title: string;
  titleNative: string | null;
  description: string | null;
  visualEmoji: string;
  imageUrl: string | null;
  audioText: string;
  audioUrl: string | null;
  language: string;
  cardTheme: string;
  order: number;
}

export interface ClassOneSubjectItem {
  id: string;
  name: string;
  code: string;
  description: string | null;
  lessons: ClassOneLessonItem[];
}

export interface CardThemeStyle {
  bg: string;
  border: string;
  accent: string;
  badge: string;
}

const THEME_MAP: Record<string, CardThemeStyle> = {
  blue: {
    bg: "from-sky-50 via-blue-50 to-indigo-50 dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950/60",
    border: "border-blue-200 dark:border-blue-800/60",
    accent: "bg-blue-600 text-white",
    badge: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200",
  },
  orange: {
    bg: "from-orange-50 via-amber-50 to-yellow-50 dark:from-slate-800 dark:via-amber-950/30 dark:to-slate-800",
    border: "border-orange-200 dark:border-orange-800/60",
    accent: "bg-[#FF6B5E] text-[#0B1B3A]",
    badge: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/50 dark:text-orange-200",
  },
  emerald: {
    bg: "from-emerald-50 via-green-50 to-teal-50 dark:from-slate-800 dark:via-emerald-950/30 dark:to-slate-800",
    border: "border-emerald-200 dark:border-emerald-800/60",
    accent: "bg-emerald-600 text-white",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-200",
  },
  purple: {
    bg: "from-purple-50 via-fuchsia-50 to-pink-50 dark:from-slate-800 dark:via-purple-950/30 dark:to-slate-800",
    border: "border-purple-200 dark:border-purple-800/60",
    accent: "bg-purple-600 text-white",
    badge: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-200",
  },
  amber: {
    bg: "from-amber-50 via-yellow-50 to-orange-50 dark:from-slate-800 dark:via-amber-950/30 dark:to-slate-800",
    border: "border-amber-200 dark:border-amber-800/60",
    accent: "bg-amber-600 text-white",
    badge: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/50 dark:text-amber-200",
  },
  teal: {
    bg: "from-teal-50 via-cyan-50 to-sky-50 dark:from-slate-800 dark:via-teal-950/30 dark:to-slate-800",
    border: "border-teal-200 dark:border-teal-800/60",
    accent: "bg-teal-600 text-white",
    badge: "bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/50 dark:text-teal-200",
  },
};

export function getCardThemeStyle(theme?: string | null): CardThemeStyle {
  return THEME_MAP[(theme || "blue").toLowerCase()] || THEME_MAP.blue;
}

export function isRtlAudioLanguage(language?: string | null): boolean {
  const normalized = (language || "").toLowerCase();
  return normalized.startsWith("ur") || normalized.startsWith("ar");
}

export function getAudioLanguageLabel(language?: string | null): string {
  const normalized = (language || "").toLowerCase();
  if (normalized.startsWith("ur")) return "Urdu Audio";
  if (normalized.startsWith("ar")) return "Arabic Recitation";
  return "English Audio";
}

export function computeStarsProgress(completedIds: string[], totalCount: number): {
  completed: number;
  total: number;
  percent: number;
} {
  const safeTotal = Math.max(0, totalCount);
  const completed = Math.min(safeTotal, new Set(completedIds).size);
  const percent = safeTotal === 0 ? 0 : Math.round((completed / safeTotal) * 100);
  return { completed, total: safeTotal, percent };
}

export const CLASS1_SUBJECT_ORDER = [
  "English",
  "Urdu",
  "Mathematics",
  "General Knowledge",
  "Islamiat",
  "Nazra Quran",
] as const;
