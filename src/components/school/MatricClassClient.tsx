"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Settings,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  ChapterQuestionItem,
  MatricSubjectView,
  filterMatricSubjects,
  groupQuestionsByChapter,
  parseMcqOptions,
} from "@/lib/chapter-questions";
import { isRtlAudioLanguage } from "@/lib/class1-lessons";

export function MatricClassClient({
  grade,
  subjects,
  questions,
}: {
  grade: 9 | 10;
  subjects: MatricSubjectView[];
  questions: ChapterQuestionItem[];
}) {
  const [group, setGroup] = useState<"SCIENCE" | "ARTS">("SCIENCE");
  const [scienceElective, setScienceElective] = useState<"Biology" | "Computer Science">("Biology");
  const [activeSubjectId, setActiveSubjectId] = useState<string>("");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedShorts, setRevealedShorts] = useState<Record<string, boolean>>({});

  const visibleSubjects = useMemo(
    () => filterMatricSubjects(subjects, group, scienceElective),
    [subjects, group, scienceElective]
  );

  const activeSubject =
    visibleSubjects.find((s) => s.id === activeSubjectId) || visibleSubjects[0];

  const subjectQuestions = useMemo(
    () => (activeSubject ? questions.filter((q) => q.subjectId === activeSubject.id) : []),
    [questions, activeSubject]
  );

  const chapters = useMemo(
    () => groupQuestionsByChapter(subjectQuestions),
    [subjectQuestions]
  );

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
            <span>Class {grade} (Matric) • Science &amp; Arts</span>
          </span>
        </div>

        <Link
          href="/dashboard/admin/school"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1B3A] text-white text-xs font-bold hover:bg-[#132B5E]"
        >
          <Settings className="w-3.5 h-3.5 text-[#5EEAD4]" />
          <span>Admin: Manage Arts Electives</span>
        </Link>
      </div>

      {/* Group Switcher (Science vs Arts + Biology/Computer Science toggle) */}
      <section className="glass-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setGroup("SCIENCE");
                setActiveSubjectId("");
              }}
              className={`px-5 py-2.5 rounded-xl text-sm font-heading font-extrabold border-2 cursor-pointer transition-all ${
                group === "SCIENCE"
                  ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-md"
                  : "bg-white text-[#0B1B3A] border-slate-200"
              }`}
            >
              Science Group
            </button>
            <button
              type="button"
              onClick={() => {
                setGroup("ARTS");
                setActiveSubjectId("");
              }}
              className={`px-5 py-2.5 rounded-xl text-sm font-heading font-extrabold border-2 cursor-pointer transition-all ${
                group === "ARTS"
                  ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-md"
                  : "bg-white text-[#0B1B3A] border-slate-200"
              }`}
            >
              Arts Group (Admin-Managed Electives)
            </button>
          </div>

          {group === "SCIENCE" && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-600">Elective:</span>
              {(["Biology", "Computer Science"] as const).map((el) => (
                <button
                  key={el}
                  type="button"
                  onClick={() => {
                    setScienceElective(el);
                    setActiveSubjectId("");
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    scienceElective === el
                      ? "bg-[#FF6B5E] text-[#0B1B3A] border-[#FF6B5E]"
                      : "bg-white text-[#0B1B3A] border-slate-200"
                  }`}
                >
                  {el}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subject Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
          {visibleSubjects.map((sub) => {
            const active = sub.id === activeSubject?.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveSubjectId(sub.id)}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  active
                    ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-md"
                    : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
                }`}
              >
                <div className="text-xs sm:text-sm font-heading font-extrabold truncate">
                  {sub.name}
                </div>
                <div className="text-[10px] mt-0.5 opacity-80 font-semibold">
                  {sub.groupName === "Compulsory" ? "Compulsory" : `${sub.groupName} Elective`}
                  {" • "}
                  {sub.mcqCount} MCQ / {sub.shortCount} Short
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Chapter-wise MCQs & Short Questions */}
      {activeSubject && (
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#FF6B5E]" />
            <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A]">
              {activeSubject.name} — Chapter-Wise MCQs &amp; Short Questions
            </h2>
          </div>

          {chapters.length === 0 ? (
            <div className="glass-card p-8 text-center text-sm text-slate-600">
              No chapter questions seeded yet for {activeSubject.name}. Admins can add electives and content via{" "}
              <Link href="/dashboard/admin/school" className="text-[#FF6B5E] font-bold hover:underline">
                School Management
              </Link>
              .
            </div>
          ) : (
            chapters.map((ch) => (
              <div key={ch.chapterNumber} className="glass-card p-6 sm:p-8 space-y-6 border-2 border-slate-200/80">
                <div className="border-b border-slate-200 pb-3">
                  <span className="text-[11px] font-bold text-[#FF6B5E] uppercase tracking-wider">
                    Chapter {ch.chapterNumber}
                  </span>
                  <h3 className="text-xl font-heading font-extrabold text-[#0B1B3A]">
                    {ch.chapterTitle}
                  </h3>
                </div>

                {/* MCQs */}
                {ch.mcqs.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-heading font-extrabold text-[#0B1B3A] uppercase tracking-wider">
                      Multiple Choice Questions (1 Mark Each)
                    </h4>
                    {ch.mcqs.map((q) => {
                      const opts = parseMcqOptions(q.optionsJson);
                      const picked = selectedAnswers[q.id];
                      const rtl = isRtlAudioLanguage(q.language) && /[؀-ۿ]/.test(q.question);
                      const ok = picked !== undefined && picked === q.correctIndex;
                      return (
                        <div key={q.id} className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                          <p
                            dir={rtl ? "rtl" : "ltr"}
                            className={`text-sm sm:text-base font-bold text-[#0B1B3A] ${rtl ? "font-urdu text-xl" : ""}`}
                          >
                            {q.question}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {opts.map((opt, idx) => {
                              const selected = picked === idx;
                              const isCorrect = idx === q.correctIndex;
                              let cls = "bg-slate-50 border-slate-200 text-[#0B1B3A] hover:border-[#FF6B5E]/60";
                              if (picked !== undefined) {
                                if (isCorrect) cls = "bg-emerald-50 border-emerald-500 text-emerald-900";
                                else if (selected) cls = "bg-rose-50 border-rose-400 text-rose-900";
                              }
                              return (
                                <button
                                  key={`${q.id}-${idx}`}
                                  type="button"
                                  onClick={() => setSelectedAnswers((p) => ({ ...p, [q.id]: idx }))}
                                  dir={rtl ? "rtl" : "ltr"}
                                  className={`text-left px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${cls} ${rtl ? "font-urdu text-lg" : ""}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {picked !== undefined && (
                            <div
                              className={`text-xs font-semibold flex items-start gap-1.5 ${
                                ok ? "text-emerald-700" : "text-rose-700"
                              }`}
                            >
                              {ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                              <span>{q.modelAnswer}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Short Questions */}
                {ch.shorts.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-heading font-extrabold text-[#0B1B3A] uppercase tracking-wider">
                      Short Questions (2 Marks Each)
                    </h4>
                    {ch.shorts.map((q) => {
                      const shown = Boolean(revealedShorts[q.id]);
                      const rtl = isRtlAudioLanguage(q.language) && /[؀-ۿ]/.test(q.question);
                      return (
                        <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p
                              dir={rtl ? "rtl" : "ltr"}
                              className={`text-sm sm:text-base font-bold text-[#0B1B3A] flex-1 ${rtl ? "font-urdu text-xl" : ""}`}
                            >
                              {q.question}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedShorts((p) => ({ ...p, [q.id]: !p[q.id] }))
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B1B3A] text-white text-xs font-bold cursor-pointer shrink-0"
                            >
                              {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              <span>{shown ? "Hide Answer" : "Show Model Answer"}</span>
                            </button>
                          </div>
                          {shown && (
                            <div
                              dir={rtl ? "rtl" : "ltr"}
                              className={`p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 ${rtl ? "font-urdu text-lg leading-loose" : ""}`}
                            >
                              <strong>Model Answer:</strong> {q.modelAnswer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
