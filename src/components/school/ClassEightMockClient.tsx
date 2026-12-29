"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Languages,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
} from "lucide-react";
import { CLASS6_CORE_SUBJECTS, CLASS6_OPTIONAL_SUBJECTS } from "@/lib/class6-planner";
import { RevisionQuestionItem, parseQuestionOptions } from "@/lib/class5-revision";
import { computeExamBreakdown, formatCountdown } from "@/lib/class8-mock";
import { isRtlAudioLanguage } from "@/lib/class1-lessons";

const SUBJECT_ICONS: Record<string, string> = {
  English: "🔤",
  Urdu: "📝",
  Mathematics: "🔢",
  "General Science": "🔬",
  History: "🏛️",
  Geography: "🗺️",
  Islamiat: "🕌",
  "Computer Education": "💻",
  Arabic: "📖",
  Pashto: "🗣️",
};

type ExamPhase = "SETUP" | "RUNNING" | "RESULT";

export function ClassEightMockClient({
  questions,
}: {
  questions: RevisionQuestionItem[];
}) {
  const [optionalLang, setOptionalLang] = useState<string>("Arabic");
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [durationMins, setDurationMins] = useState<number>(20);
  const [phase, setPhase] = useState<ExamPhase>("SETUP");
  const [secondsLeft, setSecondsLeft] = useState<number>(20 * 60);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);

  const availableSubjects = useMemo(() => {
    const list: string[] = [...CLASS6_CORE_SUBJECTS];
    if (optionalLang === "Arabic" || optionalLang === "Pashto") list.push(optionalLang);
    return list;
  }, [optionalLang]);

  const examQuestions = useMemo(() => {
    if (selectedSubject === "ALL") return questions;
    return questions.filter((q) => q.subjectName === selectedSubject);
  }, [questions, selectedSubject]);

  const submitExam = useCallback(() => {
    setPhase("RESULT");
  }, []);

  // Countdown timer with automatic submission at 00:00
  useEffect(() => {
    if (phase !== "RUNNING") return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setPhase("RESULT");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  const startExam = (subjectFilter: string, mins: number) => {
    setSelectedSubject(subjectFilter);
    setDurationMins(mins);
    setSecondsLeft(mins * 60);
    setAnswers({});
    setCurrentIdx(0);
    setPhase("RUNNING");
  };

  const result = useMemo(
    () => (phase === "RESULT" ? computeExamBreakdown(examQuestions, answers) : null),
    [phase, examQuestions, answers]
  );

  const timerColor =
    secondsLeft <= 30
      ? "bg-rose-600 text-white animate-pulse"
      : secondsLeft <= 120
      ? "bg-amber-500 text-white"
      : "bg-[#0B1B3A] text-white";

  const activeQ = examQuestions[currentIdx] || examQuestions[0];
  const answeredCount = examQuestions.filter((q) => answers[q.id] !== undefined).length;

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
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
            <span>Class 8 • Timed Mock Exams</span>
          </span>
        </div>

        {phase === "RUNNING" && (
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl font-mono text-base font-extrabold shadow-md ${timerColor}`}>
            <Timer className="w-5 h-5" />
            <span>{formatCountdown(secondsLeft)}</span>
          </div>
        )}
      </div>

      {/* SETUP PHASE */}
      {phase === "SETUP" && (
        <div className="space-y-6">
          {/* Subjects + Optional Arabic/Pashto */}
          <section className="glass-card p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-heading font-extrabold text-[#0B1B3A]">
                  Class 8 Subjects ({availableSubjects.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Same core subjects as Class 6, plus Arabic or Pashto optional language.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Languages className="w-4 h-4 text-[#FF6B5E]" />
                <span className="text-xs font-bold text-slate-700">Optional:</span>
                {[...CLASS6_OPTIONAL_SUBJECTS, "None"].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setOptionalLang(lang)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                      optionalLang === lang
                        ? "bg-[#0B1B3A] text-white border-[#FF6B5E]"
                        : "bg-white text-[#0B1B3A] border-slate-200"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {availableSubjects.map((sub) => {
                const isOptional = sub === "Arabic" || sub === "Pashto";
                const qCount = questions.filter((q) => q.subjectName === sub).length;
                const label = sub === "Mathematics" ? "Math" : sub === "Computer Education" ? "Computer" : sub;
                return (
                  <div
                    key={sub}
                    className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between gap-2 ${
                      isOptional ? "bg-orange-50/70 border-orange-200" : "bg-white border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl" aria-hidden="true">
                        {SUBJECT_ICONS[sub] || "📘"}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-heading font-extrabold text-[#0B1B3A] truncate">
                          {label}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500">
                          {isOptional ? "Optional" : `${qCount} Mock Qs`}
                        </div>
                      </div>
                    </div>
                    {qCount > 0 && (
                      <button
                        type="button"
                        onClick={() => startExam(sub, 5)}
                        className="w-full py-1.5 rounded-xl bg-slate-100 hover:bg-[#0B1B3A] hover:text-white text-[11px] font-bold text-[#0B1B3A] transition-colors cursor-pointer"
                      >
                        5-Min Quick Mock
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Full Mock Exam CTA Card */}
          <section className="rounded-3xl bg-gradient-to-br from-[#0B1B3A] via-[#132B5E] to-[#0B1B3A] text-white p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-white/10">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B5E]/20 text-[#5EEAD4] text-xs font-bold border border-[#FF6B5E]/40">
                <Clock className="w-3.5 h-3.5" />
                <span>Exam Simulation Mode</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-heading font-extrabold">
                Full Class 8 Timed Mock Exam
              </h2>
              <p className="text-sm text-slate-300 max-w-xl">
                {questions.length} board-style MCQs across all 8 compulsory subjects. Timer auto-submits when time runs out, and you get an instant Pakistani board grade (A+ to F).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                type="button"
                onClick={() => startExam("ALL", 10)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-heading font-extrabold text-sm cursor-pointer"
              >
                <Timer className="w-4 h-4" />
                <span>10 Min Sprint</span>
              </button>
              <button
                type="button"
                onClick={() => startExam("ALL", 20)}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#FF6B5E] hover:bg-[#0F766E] text-white font-heading font-extrabold text-sm shadow-lg cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start 20-Min Full Mock</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* RUNNING PHASE */}
      {phase === "RUNNING" && activeQ && (
        <div className="space-y-5">
          {/* Progress Bar */}
          <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-bold text-[#0B1B3A]">
              Question {currentIdx + 1} of {examQuestions.length} • Answered:{" "}
              <span className="text-[#FF6B5E]">{answeredCount}</span> / {examQuestions.length}
              {" • "}Duration: {durationMins} min
            </div>
            <button
              type="button"
              onClick={submitExam}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              Submit Exam Now
            </button>
          </div>

          {/* Active Question Card */}
          <div className="glass-card p-6 sm:p-8 space-y-5 border-2 border-slate-200/80">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                {activeQ.subjectName}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-[#0F766E]">
                {activeQ.topic}
              </span>
            </div>

            <p
              dir={isRtlAudioLanguage(activeQ.language) && /[؀-ۿ]/.test(activeQ.question) ? "rtl" : "ltr"}
              className={`text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A] ${
                isRtlAudioLanguage(activeQ.language) && /[؀-ۿ]/.test(activeQ.question) ? "font-urdu text-3xl" : ""
              }`}
            >
              {activeQ.question}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {parseQuestionOptions(activeQ.optionsJson).map((opt, idx) => {
                const selected = answers[activeQ.id] === idx;
                const rtl = isRtlAudioLanguage(activeQ.language) && /[؀-ۿ]/.test(opt);
                return (
                  <button
                    key={`${activeQ.id}-opt-${idx}`}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [activeQ.id]: idx }))}
                    dir={rtl ? "rtl" : "ltr"}
                    className={`text-left px-5 py-4 rounded-2xl border-2 font-bold text-sm sm:text-base transition-all cursor-pointer ${
                      selected
                        ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-md"
                        : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
                    } ${rtl ? "font-urdu text-xl" : ""}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0B1B3A] disabled:opacity-40 cursor-pointer"
              >
                ← Previous
              </button>
              <button
                type="button"
                disabled={currentIdx >= examQuestions.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                className="px-5 py-2.5 rounded-xl bg-[#0B1B3A] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Question Palette */}
          <div className="glass-card p-4 flex flex-wrap gap-2">
            {examQuestions.map((q, idx) => {
              const answered = answers[q.id] !== undefined;
              const current = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold border-2 cursor-pointer transition-all ${
                    current
                      ? "bg-[#FF6B5E] text-[#0B1B3A] border-[#0B1B3A] scale-105"
                      : answered
                      ? "bg-emerald-100 text-emerald-900 border-emerald-400"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* RESULT PHASE */}
      {phase === "RESULT" && result && (
        <div className="space-y-6">
          <section className="glass-card p-8 text-center space-y-4 border-2 border-[#FF6B5E]/40">
            <Award className="w-12 h-12 text-[#FF6B5E] mx-auto" />
            <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A]">
              Mock Exam Result: Grade {result.grade} ({result.label})
            </h2>
            <p className="text-base font-bold text-slate-700">
              {result.correct} / {result.total} Correct ({result.percent}%) •{" "}
              <span className={result.passed ? "text-emerald-700" : "text-rose-700"}>
                {result.passed ? "PASSED" : "NEEDS MORE PRACTICE"}
              </span>
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPhase("SETUP")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0B1B3A] text-white text-sm font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Take Another Mock Exam</span>
              </button>
            </div>
          </section>

          {/* Per-Subject Breakdown */}
          <section className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
              Subject-Wise Performance
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {result.bySubject.map((s) => (
                <div key={s.subjectName} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
                  <div className="text-sm font-heading font-extrabold text-[#0B1B3A]">
                    {SUBJECT_ICONS[s.subjectName] || "📘"} {s.subjectName}
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full ${s.percent >= 60 ? "bg-emerald-500" : "bg-rose-500"}`}
                      style={{ width: `${s.percent}%` }}
                    />
                  </div>
                  <div className="text-xs font-bold text-slate-600">
                    {s.correct} / {s.total} ({s.percent}%)
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Detailed Review */}
          <section className="space-y-3">
            <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">Answer Review</h3>
            {examQuestions.map((q, idx) => {
              const opts = parseQuestionOptions(q.optionsJson);
              const picked = answers[q.id];
              const ok = picked === q.correctIndex;
              return (
                <div key={q.id} className="glass-card p-5 space-y-2 border border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500">
                      Q{idx + 1} • {q.subjectName} ({q.topic})
                    </span>
                    <span className={`inline-flex items-center gap-1 text-xs font-bold ${ok ? "text-emerald-700" : "text-rose-700"}`}>
                      {ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {ok ? "Correct" : "Incorrect"}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-[#0B1B3A]">{q.question}</p>
                  <p className="text-xs text-slate-700">
                    <strong>Correct Answer:</strong> {opts[q.correctIndex]}
                    {picked !== undefined && picked !== q.correctIndex && (
                      <span className="text-rose-700"> • Your Answer: {opts[picked]}</span>
                    )}
                  </p>
                  {q.explanation && <p className="text-xs text-slate-600">{q.explanation}</p>}
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
