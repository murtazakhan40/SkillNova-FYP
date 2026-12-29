export type CourseLearningType = "ONLINE" | "RECORDED" | "PRACTICAL";

export const COURSE_LEARNING_TYPES: CourseLearningType[] = [
  "ONLINE",
  "RECORDED",
  "PRACTICAL",
];

export interface LearningTypeMeta {
  value: CourseLearningType;
  label: string;
  shortLabel: string;
  badgeText: string;
  href: string;
  description: string;
  badgeClass: string;
  pillActiveClass: string;
}

export const LEARNING_TYPE_META: Record<CourseLearningType, LearningTypeMeta> = {
  ONLINE: {
    value: "ONLINE",
    label: "Online (Live Classes)",
    shortLabel: "Online Live",
    badgeText: "Online Live",
    href: "/online-courses",
    description:
      "Live, instructor-led interactive cohorts with scheduled classes, real-time Q&A, and guided peer learning.",
    badgeClass: "bg-orange-50/95 text-[#0F766E] border-orange-200/80",
    pillActiveClass: "bg-[#FF6B5E] text-[#0B1B3A] border-[#FF6B5E] shadow-xs",
  },
  RECORDED: {
    value: "RECORDED",
    label: "Recorded Lectures",
    shortLabel: "Recorded",
    badgeText: "Recorded",
    href: "/recorded-courses",
    description:
      "Self-paced HD video lectures available 24/7 with downloadable resources, private study notes, and quizzes.",
    badgeClass: "bg-blue-50/95 text-blue-700 border-blue-200/80",
    pillActiveClass: "bg-blue-600 text-white border-blue-600 shadow-xs",
  },
  PRACTICAL: {
    value: "PRACTICAL",
    label: "Practical Classes (In-Person)",
    shortLabel: "Practical",
    badgeText: "Practical Lab",
    href: "/practical-courses",
    description:
      "Hands-on in-person lab sessions focused on building real projects with direct faculty mentorship and review.",
    badgeClass: "bg-emerald-50/95 text-emerald-700 border-emerald-200/80",
    pillActiveClass: "bg-emerald-600 text-white border-emerald-600 shadow-xs",
  },
};

export function normalizeLearningType(
  raw: string | null | undefined,
  fallback: CourseLearningType = "RECORDED"
): CourseLearningType {
  if (!raw) return fallback;
  const upper = raw.trim().toUpperCase();
  if (upper === "ONLINE" || upper === "RECORDED" || upper === "PRACTICAL") {
    return upper;
  }
  return fallback;
}

export function isValidLearningType(raw: string | null | undefined): raw is CourseLearningType {
  if (!raw) return false;
  const upper = raw.trim().toUpperCase();
  return upper === "ONLINE" || upper === "RECORDED" || upper === "PRACTICAL";
}

export function getLearningTypeMeta(raw: string | null | undefined): LearningTypeMeta {
  return LEARNING_TYPE_META[normalizeLearningType(raw)];
}
