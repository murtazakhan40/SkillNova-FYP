"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import { ClassFourSubjectSummary } from "@/lib/class4-math";
import {
  RevisionEvaluation,
  RevisionQuestionItem,
  evaluateRevisionTest,
  parseQuestionOptions,
} from "@/lib/class5-revision";
import { isRtlAudioLanguage } from "@/lib/class1-lessons";

const REPORT_STORAGE_KEY = "sn_class5_last_revision_report";

const SUBJECT_ICONS: Record<string, string> = {
  English: "🔤",
  Urdu: "📝",
  Mathematics: "🔢",
  "General Science": "🔬",
  "Social Studies": "🗺️",
  Islamiat: "🕌",
  "Nazra Quran": "📖",
};

export function ClassFiveClient({
  subjects,
  questions,
}: {
  subjects: ClassFourSubjectSummary[];
  questions: RevisionQuestionItem[];
}) {
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [weakOnlyTopics, setWeakOnlyTopics] = useState<string[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [report, setReport] = useState<RevisionEvaluation | null>(null);
  const [savedReport, setSavedReport] = useState<RevisionEvaluation | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(REPORT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RevisionEvaluation;
        if (parsed && typeof parsed.total === "number" && Array.isArray(parsed.topics)) {
          setSavedReport(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const activeQuestions = useMemo(() => {
    if (weakOnlyTopics && weakOnlyTopics.length > 0) {
      return questions.filter((q) => weakOnlyTopics.includes(`${q.subjectName}::${q.topic}`));
    }
    if (selectedSubject === "ALL") return questions;
    return questions.filter((q) => q.subjectName === selectedSubject);
  }, [questions, selectedSubject, weakOnlyTopics]);

  const answeredCount = activeQuestions.filter((q) => answers[q.id] !== undefined).length;

  const handleSubmit = () => {
    const result = evaluateRevisionTest(activeQuestions, answers);
    setReport(result);
    setSavedReport(result);
    try {
      window.localStorage.setItem(REPORT_STORAGE_KEY, JSON.stringify(result));
    } catch {
      // ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = (subjectFilter?: string) => {
    setAnswers({});
    setReport(null);
    setWeakOnlyTopics(null);
    if (subjectFilter !== undefined) setSelectedSubject(subjectFilter);
  };

  const handleRetryWeakTopics = (weakKeys: string[]) => {
    setAnswers({});
    setReport(null);
    setSelectedSubject("ALL");
    setWeakOnlyTopics(weakKeys);
  };

  const displayedReport = report || savedReport;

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
            <span>Class 5 • Full-Syllabus Revision &amp; Weak-Topic Report</span>
          </span>
        </div>

        <div className="glass-card px-4 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0B1B3A] text-[#5EEAD4] flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Progress
            </div>
            <div className="text-sm font-heading font-extrabold text-[#0B1B3A]">
              {answeredCount} / {activeQuestions.length} Answered
            </div>
          </div>
        </div>
      </div>

      {/* All 7 Subjects */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-heading font-extrabold text-[#0B1B3A]">
          Class 5 Subjects ({subjects.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          <button
            type="button"
            onClick={() => handleReset("ALL")}
            className={`p-3 rounded-2xl border-2 text-center flex flex-col items-center gap-1 justify-center cursor-pointer transition-all min-h-[90px] ${
              selectedSubject === "ALL" && !weakOnlyTopics
                ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-md"
                : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
            }`}
          >
            <span className="text-xl" aria-hidden="true">🎯</span>
            <span className="text-xs font-heading font-extrabold">Full Syllabus</span>
            <span className="text-[10px] opacity-80">{questions.length} Qs</span>
          </button>

          {subjects.map((sub) => {
            const label = sub.name === "Mathematics" ? "Math" : sub.name;
            const active = selectedSubject === sub.name && !weakOnlyTopics;
            const count = questions.filter((q) => q.subjectName === sub.name).length;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => handleReset(sub.name)}
                className={`p-3 rounded-2xl border-2 text-center flex flex-col items-center gap-1 justify-center cursor-pointer transition-all min-h-[90px] ${
                  active
                    ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-md"
                    : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
                }`}
              >
                <span className="text-xl" aria-hidden="true">
                  {SUBJECT_ICONS[sub.name] || "📘"}
                </span>
                <span className="text-[11px] font-heading font-extrabold leading-tight">
                  {label}
                </span>
                <span className="text-[10px] opacity-75">{count} Qs</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Weak-Topic Report Panel (shown after submitting OR from last saved attempt) */}
      {displayedReport && (
        <section className="glass-card p-6 sm:p-8 space-y-5 border-2 border-[#FF6B5E]/40">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#FF6B5E] text-[#0B1B3A] flex items-center justify-center">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-heading font-extrabold text-[#0B1B3A]">
                  {report ? "Revision Test Result & Weak-Topic Report" : "Last Weak-Topic Report"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Score: <strong>{displayedReport.correct} / {displayedReport.total}</strong> ({displayedReport.percent}%)
                  {" • "}Weak: <strong>{displayedReport.weakTopics.length}</strong>
                  {" • "}Strong: <strong>{displayedReport.strongTopics.length}</strong>
                </p>
              </div>
            </div>

            {displayedReport.weakTopics.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  handleRetryWeakTopics(displayedReport.weakTopics.map((t) => t.key))
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                <Target className="w-4 h-4" />
                <span>Retry Weak Topics Only</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayedReport.topics.map((t) => {
              const barColor =
                t.status === "WEAK"
                  ? "bg-rose-500"
                  : t.status === "NEEDS_PRACTICE"
                  ? "bg-amber-500"
                  : "bg-emerald-500";
              const badgeClass =
                t.status === "WEAK"
                  ? "bg-rose-100 text-rose-800"
                  : t.status === "NEEDS_PRACTICE"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800";
              const label =
                t.status === "WEAK"
                  ? "Weak — Revise"
                  : t.status === "NEEDS_PRACTICE"
                  ? "Needs Practice"
                  : "Strong";
              return (
                <div key={t.key} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-500">{t.subjectName}</div>
                      <div className="text-sm font-heading font-extrabold text-[#0B1B3A] truncate">
                        {t.topic}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badgeClass}`}>
                      {label}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${barColor}`} style={{ width: `${t.percent}%` }} />
                  </div>
                  <div className="text-xs font-bold text-slate-600">
                    {t.correct} / {t.total} correct ({t.percent}%)
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Weak-Topic Retry Banner */}
      {weakOnlyTopics && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>Practicing {activeQuestions.length} question(s) from your weak topics.</span>
          </div>
          <button
            type="button"
            onClick={() => handleReset("ALL")}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-800 cursor-pointer"
          >
            Back to Full Syllabus
          </button>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {activeQuestions.map((q, idx) => {
          const options = parseQuestionOptions(q.optionsJson);
          const picked = answers[q.id];
          const isRtl = isRtlAudioLanguage(q.language);
          const showResult = report !== null;
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="glass-card p-5 sm:p-6 space-y-4 border border-slate-200/80"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0B1B3A] text-white">
                    Q{idx + 1}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                    {q.subjectName}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-[#0F766E]">
                    {q.topic}
                  </span>
                </div>

                {showResult && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      isCorrect ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    {isCorrect ? "Correct" : "Review"}
                  </span>
                )}
              </div>

              <p
                dir={isRtl && /[؀-ۿ]/.test(q.question) ? "rtl" : "ltr"}
                className={`text-base sm:text-lg font-extrabold text-[#0B1B3A] ${
                  isRtl && /[؀-ۿ]/.test(q.question) ? "font-urdu text-2xl" : ""
                }`}
              >
                {q.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const isAnswer = optIdx === q.correctIndex;
                  let cls =
                    "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60";
                  if (showResult) {
                    if (isAnswer) cls = "bg-emerald-50 text-emerald-900 border-emerald-500";
                    else if (selected && !isAnswer) cls = "bg-rose-50 text-rose-900 border-rose-400";
                  } else if (selected) {
                    cls = "bg-[#0B1B3A] text-white border-[#FF6B5E]";
                  }

                  return (
                    <button
                      key={`${q.id}-opt-${optIdx}`}
                      type="button"
                      disabled={showResult}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      dir={isRtl && /[؀-ۿ]/.test(opt) ? "rtl" : "ltr"}
                      className={`text-left px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all cursor-pointer disabled:cursor-default ${cls} ${
                        isRtl && /[؀-ۿ]/.test(opt) ? "font-urdu text-lg" : ""
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {showResult && q.explanation && (
                <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {!report ? (
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-[#FF6B5E] hover:bg-[#0F766E] text-white font-heading font-extrabold text-sm shadow-lg cursor-pointer"
          >
            <ClipboardCheck className="w-5 h-5" />
            <span>Submit Revision Test &amp; See Weak-Topic Report</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleReset(selectedSubject)}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0B1B3A] hover:bg-[#132B5E] text-white font-heading font-extrabold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Test</span>
          </button>
        )}
      </div>
    </div>
  );
}
