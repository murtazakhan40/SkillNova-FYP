export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function computeExamCountdown(targetIsoDate: string, nowMs: number): CountdownParts {
  const targetMs = new Date(`${targetIsoDate}T09:00:00`).getTime();
  if (!Number.isFinite(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

export interface RevisionTaskItem {
  id: string;
  phase: string;
  title: string;
  detail: string;
}

export const CLASS12_REVISION_PLAN: RevisionTaskItem[] = [
  {
    id: "p1-syllabus",
    phase: "Phase 1 • Weeks 1–3",
    title: "Complete Full Syllabus & Chapter Summaries",
    detail: "Finish remaining chapters and write 1-page key points for every compulsory and elective subject.",
  },
  {
    id: "p1-formulas",
    phase: "Phase 1 • Weeks 1–3",
    title: "Build Formula, Reaction & Diagram Sheets",
    detail: "Collect Physics formulas, Math identities, Chemistry equations, or Biology labeled diagrams in one notebook.",
  },
  {
    id: "p2-mcqs",
    phase: "Phase 2 • Weeks 4–5",
    title: "Practice Board-Pattern MCQs Daily",
    detail: "Solve 30–50 chapter-wise MCQs every day to build speed and accuracy for Section A.",
  },
  {
    id: "p2-short",
    phase: "Phase 2 • Weeks 4–5",
    title: "Review High-Yield Short & Long Questions",
    detail: "Focus on concise, high-scoring board answers with headings, examples, and units.",
  },
  {
    id: "p3-mocks",
    phase: "Phase 3 • Week 6",
    title: "Attempt Timed Full-Length Model Papers",
    detail: "Sit in a quiet room for 3 hours per paper to practice neat presentation and time management.",
  },
  {
    id: "p4-final",
    phase: "Phase 4 • Final Week",
    title: "Light Revision, Sleep & Roll Number Check",
    detail: "Revise weak topics only, sleep 7–8 hours daily, and verify your roll number slip and stationery.",
  },
];

export interface EntryTestGuide {
  id: string;
  groupName: string;
  testNames: string;
  focusSubjects: string[];
  targetDegrees: string;
  tip: string;
}

export const ENTRY_TEST_GUIDES: EntryTestGuide[] = [
  {
    id: "mdcat",
    groupName: "Pre-Medical",
    testNames: "MDCAT (PMDC) · NUMS · Aga Khan",
    focusSubjects: ["Biology", "Chemistry", "Physics", "English", "Logical Reasoning"],
    targetDegrees: "MBBS, BDS, DPT, Pharm-D, Biotechnology",
    tip: "Master every line of Biology textbooks and practice timed Chemistry/Physics numericals without a calculator.",
  },
  {
    id: "ecat-net",
    groupName: "Pre-Engineering",
    testNames: "ECAT · NUST NET · GIKI · FAST · PIEAS",
    focusSubjects: ["Mathematics", "Physics", "Chemistry", "English"],
    targetDegrees: "Electrical, Civil, Mechanical, Chemical & Software Engineering",
    tip: "Focus heavily on Calculus, Vectors, Mechanics, and Electricity with mental-math shortcuts.",
  },
  {
    id: "ics-entry",
    groupName: "ICS",
    testNames: "NUST NET (CS) · FAST · COMSATS · PU CS",
    focusSubjects: ["Mathematics", "Physics", "Computer Science", "English", "Analytical"],
    targetDegrees: "BS Computer Science, Software Engineering, AI, Cyber Security",
    tip: "Prioritize Mathematics (Matrices, Calculus, Probability) plus programming logic and analytical puzzles.",
  },
  {
    id: "icom-entry",
    groupName: "I.Com",
    testNames: "IBA · LUMS · NUST NBS · HEC Business Tests",
    focusSubjects: ["Quantitative Math", "English Reading", "Business & Accounting Basics"],
    targetDegrees: "BBA, BS Accounting & Finance, Economics, Banking",
    tip: "Practice percentages, ratios, word problems, and reading comprehension under strict time limits.",
  },
  {
    id: "fa-entry",
    groupName: "FA",
    testNames: "HEC LAT (Law) · USAT · University Admissions",
    focusSubjects: ["English", "General Knowledge", "Essay Writing", "Pakistan & Islamic Studies"],
    targetDegrees: "LLB (Law), Psychology, Mass Comm, International Relations, Education",
    tip: "Build daily reading habits, practice structured essays, and stay updated on current affairs.",
  },
];

export function computeRevisionPercent(checkedIds: string[], totalCount: number): number {
  const safeTotal = Math.max(0, totalCount);
  if (safeTotal === 0) return 0;
  const done = Math.min(safeTotal, new Set(checkedIds).size);
  return Math.round((done / safeTotal) * 100);
}
