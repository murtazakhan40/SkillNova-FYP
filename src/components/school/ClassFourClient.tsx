"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Eye,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from "lucide-react";
import {
  ClassFourSubjectSummary,
  MathProblemItem,
  computeMathProgress,
  isMathAnswerCorrect,
  parseMathSteps,
} from "@/lib/class4-math";

const STORAGE_KEY = "sn_class4_solved_math";

const SUBJECT_ICONS: Record<string, string> = {
  English: "🔤",
  Urdu: "📝",
  Mathematics: "🔢",
  "General Science": "🔬",
  "Social Studies": "🗺️",
  Islamiat: "🕌",
  "Nazra Quran": "📖",
};

export function ClassFourClient({
  subjects,
  problems,
}: {
  subjects: ClassFourSubjectSummary[];
  problems: MathProblemItem[];
}) {
  const [activeTopic, setActiveTopic] = useState<string>("All");
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setSolvedIds(parsed.filter((x) => typeof x === "string"));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const markSolved = (id: string) => {
    setSolvedIds((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const topics = useMemo(() => {
    const unique = Array.from(new Set(problems.map((p) => p.topic)));
    return ["All", ...unique];
  }, [problems]);

  const visibleProblems = useMemo(
    () => (activeTopic === "All" ? problems : problems.filter((p) => p.topic === activeTopic)),
    [problems, activeTopic]
  );

  const progress = computeMathProgress(solvedIds, problems.length);

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/school-education"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-slate-200 text-xs font-bold text-[#0B1B3A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to School</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-[#0F766E] border border-orange-200 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Class 4 • 7 Core Subjects &amp; Step-by-Step Math</span>
          </span>
        </div>

        <div className="glass-card px-4 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Math Stars
            </div>
            <div className="text-sm font-heading font-extrabold text-[#0B1B3A]">
              {progress.completed} / {progress.total} Solved ({progress.percent}%)
            </div>
          </div>
        </div>
      </div>

      {/* All 7 Class 4 Subjects Grid */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-heading font-extrabold text-[#0B1B3A]">
          Class 4 Subjects ({subjects.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {subjects.map((sub) => {
            const label = sub.name === "Mathematics" ? "Math" : sub.name;
            const isMath = sub.name === "Mathematics";
            return (
              <div
                key={sub.id}
                className={`p-3.5 rounded-2xl border-2 text-center flex flex-col items-center gap-1.5 min-h-[100px] justify-center ${
                  isMath
                    ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-md"
                    : "bg-white/90 text-[#0B1B3A] border-slate-200/80"
                }`}
              >
                <span className="text-2xl leading-none" aria-hidden="true">
                  {SUBJECT_ICONS[sub.name] || "📘"}
                </span>
                <span className="text-xs font-heading font-extrabold leading-tight">
                  {label}
                </span>
                {isMath && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FF6B5E]/25 text-[#5EEAD4]">
                    Interactive Lab
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Step-by-Step Math Practice Lab */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#FF6B5E] text-[#0B1B3A] flex items-center justify-center shadow-sm">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A]">
                Step-by-Step Math Practice
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Try solving each question first, or reveal one helpful step at a time.
              </p>
            </div>
          </div>
        </div>

        {/* Topic Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => {
            const active = activeTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setActiveTopic(topic)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#FF6B5E] text-[#0B1B3A] border-[#FF6B5E] shadow-sm"
                    : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        {/* Problems List */}
        <div className="space-y-5">
          {visibleProblems.map((problem) => (
            <MathProblemCard
              key={problem.id}
              problem={problem}
              isSolved={solvedIds.includes(problem.id)}
              onSolved={() => markSolved(problem.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function MathProblemCard({
  problem,
  isSolved,
  onSolved,
}: {
  problem: MathProblemItem;
  isSolved: boolean;
  onSolved: () => void;
}) {
  const steps = useMemo(() => parseMathSteps(problem.stepsJson), [problem.stepsJson]);
  const [answerInput, setAnswerInput] = useState("");
  const [result, setResult] = useState<"correct" | "wrong" | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim()) return;
    if (isMathAnswerCorrect(answerInput, problem.answer)) {
      setResult("correct");
      onSolved();
    } else {
      setResult("wrong");
    }
  };

  const handleReset = () => {
    setAnswerInput("");
    setResult(null);
    setRevealedCount(0);
    setShowHint(false);
  };

  return (
    <div className="glass-card p-6 sm:p-7 space-y-5 border-2 border-slate-200/80">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
              {problem.topic}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
              {problem.difficulty}
            </span>
            {isSolved && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                Star Earned
              </span>
            )}
          </div>
          <h3 className="text-lg sm:text-xl font-heading font-extrabold text-[#0B1B3A]">
            {problem.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Question Box */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1B3A] to-[#132B5E] text-white p-5">
        <p className="text-lg sm:text-xl font-heading font-extrabold">{problem.question}</p>
      </div>

      {/* Answer Form */}
      <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={answerInput}
          onChange={(e) => {
            setAnswerInput(e.target.value);
            if (result) setResult(null);
          }}
          placeholder="Type your answer here..."
          aria-label={`Answer for ${problem.title}`}
          className="flex-1 px-4 py-3 rounded-2xl bg-white border-2 border-slate-200 text-[#0B1B3A] font-bold text-base focus:outline-none focus:border-[#FF6B5E]"
        />
        <button
          type="submit"
          className="px-6 py-3 rounded-2xl bg-[#FF6B5E] hover:bg-[#0F766E] text-white font-heading font-extrabold text-sm shadow-sm cursor-pointer"
        >
          Check Answer
        </button>
        {problem.answerHint && (
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-blue-50 text-blue-800 border border-blue-200 font-bold text-sm cursor-pointer hover:bg-blue-100"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Hint</span>
          </button>
        )}
      </form>

      {showHint && problem.answerHint && (
        <div className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs sm:text-sm text-blue-900 font-medium">
          💡 <strong>Hint:</strong> {problem.answerHint}
        </div>
      )}

      {result === "correct" && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Correct! Great job — the answer is {problem.answer}. Gold Star earned!</span>
        </div>
      )}

      {result === "wrong" && (
        <div className="px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold flex items-center gap-2">
          <XCircle className="w-5 h-5 shrink-0" />
          <span>Not quite right yet. Tap &quot;Show Next Step&quot; below to learn how to solve it!</span>
        </div>
      )}

      {/* Step-by-Step Guide Controls */}
      <div className="space-y-3 pt-2 border-t border-slate-200/80">
        <div className="flex flex-wrap items-center gap-2.5">
          {revealedCount < steps.length && (
            <button
              type="button"
              onClick={() => setRevealedCount((c) => Math.min(steps.length, c + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1B3A] text-white text-xs font-bold cursor-pointer hover:bg-[#132B5E]"
            >
              <ChevronRight className="w-4 h-4" />
              <span>
                {revealedCount === 0
                  ? "Show Step 1"
                  : `Show Next Step (${revealedCount}/${steps.length})`}
              </span>
            </button>
          )}
          {revealedCount < steps.length && (
            <button
              type="button"
              onClick={() => setRevealedCount(steps.length)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[#0B1B3A] text-xs font-bold cursor-pointer hover:bg-slate-50"
            >
              <Eye className="w-4 h-4" />
              <span>Show All Steps ({steps.length})</span>
            </button>
          )}
        </div>

        {revealedCount > 0 && (
          <div className="space-y-2.5">
            {steps.slice(0, revealedCount).map((step, idx) => (
              <div
                key={`${problem.id}-step-${idx}`}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5"
              >
                <div className="text-xs font-heading font-extrabold text-[#FF6B5E] uppercase tracking-wider">
                  {step.title}
                </div>
                <p className="text-sm text-slate-700">{step.detail}</p>
                {step.equation && (
                  <div className="inline-block mt-1 px-3 py-1 rounded-lg bg-white border border-slate-200 font-mono text-sm font-bold text-[#0B1B3A]">
                    {step.equation}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
