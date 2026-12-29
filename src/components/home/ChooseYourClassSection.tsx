"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  BookOpen,
  Video,
  PlayCircle,
  Wrench,
  Filter,
  ArrowRight,
} from "lucide-react";
import { getSchoolLevelMeta } from "@/lib/school-education";

export interface HomeBoardOption {
  id: string;
  name: string;
}

export interface HomeSubjectOption {
  id: string;
  name: string;
  isCompulsory: boolean;
  groupName: string | null;
  boardId: string | null;
}

export interface HomeSchoolClassItem {
  id: string;
  grade: number;
  name: string;
  level: string;
  subjects: HomeSubjectOption[];
}

interface ChooseYourClassSectionProps {
  boards: HomeBoardOption[];
  classes: HomeSchoolClassItem[];
}

export function ChooseYourClassSection({
  boards,
  classes,
}: ChooseYourClassSectionProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>("ALL");
  const [selectedBoardId, setSelectedBoardId] = useState<string>("ALL");
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [selectedMedium, setSelectedMedium] = useState<"ENGLISH" | "URDU">("ENGLISH");

  // Unique sorted subject names from real database records
  const subjectNames = useMemo(() => {
    const names = new Set<string>();
    classes.forEach((c) => {
      c.subjects.forEach((s) => {
        if (selectedBoardId === "ALL" || !s.boardId || s.boardId === selectedBoardId) {
          names.add(s.name);
        }
      });
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [classes, selectedBoardId]);

  const filteredClasses = useMemo(() => {
    return classes
      .filter((c) => selectedClassId === "ALL" || c.id === selectedClassId)
      .map((c) => {
        const matchingSubjects = c.subjects.filter((s) => {
          const boardOk =
            selectedBoardId === "ALL" || !s.boardId || s.boardId === selectedBoardId;
          const subjectOk =
            selectedSubject === "ALL" || s.name === selectedSubject;
          return boardOk && subjectOk;
        });
        return { ...c, matchingSubjects };
      })
      .filter((c) =>
        selectedSubject === "ALL" ? true : c.matchingSubjects.length > 0
      );
  }, [classes, selectedClassId, selectedBoardId, selectedSubject]);

  if (classes.length === 0) return null;

  const mediumLabel = selectedMedium === "URDU" ? "Urdu Medium" : "English Medium";
  const queryMedium = selectedMedium === "URDU" ? "urdu" : "english";

  return (
    <section
      id="choose-your-class"
      className="py-20 bg-white/45 backdrop-blur-sm border-y border-white/70 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-[#E6F7F5] text-[#0F766E] border border-[#99F6E4] dark:bg-[#0F766E]/30 dark:text-[#5EEAD4] dark:border-[#5EEAD4]/35 mb-2">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Pakistani School Curriculum • Class 1–12</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A] tracking-tight">
              Choose Your Class
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              Filter by class, board, subject, and medium to explore your subjects and choose Online Live, Recorded Lectures, or Practical Classes.
            </p>
          </div>
          <Link
            href="/school-education"
            className="btn-glass w-fit shrink-0"
          >
            <span>Full Curriculum</span>
            <ArrowRight className="w-4 h-4 text-[#FF6B5E]" />
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="glass-card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="home-class-filter" className="glass-label mb-1">
              Class
            </label>
            <select
              id="home-class-filter"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="glass-input min-h-[42px]"
            >
              <option value="ALL">All Classes (1–12)</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="home-board-filter" className="glass-label mb-1">
              Board
            </label>
            <select
              id="home-board-filter"
              value={selectedBoardId}
              onChange={(e) => setSelectedBoardId(e.target.value)}
              className="glass-input min-h-[42px]"
            >
              <option value="ALL">All Boards</option>
              {boards.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="home-subject-filter" className="glass-label mb-1">
              Subject
            </label>
            <select
              id="home-subject-filter"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="glass-input min-h-[42px]"
            >
              <option value="ALL">All Subjects</option>
              {subjectNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="glass-label mb-1">Medium</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100/90 border border-slate-200/80 min-h-[42px]">
              {(["ENGLISH", "URDU"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMedium(m)}
                  aria-pressed={selectedMedium === m}
                  className={`rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedMedium === m
                      ? "bg-[#0B1B3A] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#0B1B3A]"
                  }`}
                >
                  {m === "ENGLISH" ? "English" : "Urdu"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        {filteredClasses.length === 0 ? (
          <div className="glass-card p-10 text-center space-y-3">
            <Filter className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-bold text-[#0B1B3A]">
              No matching classes found
            </h3>
            <p className="text-xs text-slate-500">
              Try resetting your class, board, or subject filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedClassId("ALL");
                setSelectedBoardId("ALL");
                setSelectedSubject("ALL");
              }}
              className="btn-secondary"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredClasses.map((cls) => {
              const meta = getSchoolLevelMeta(cls.level);
              const displaySubjects = cls.matchingSubjects.slice(0, 6);
              const extraCount = Math.max(0, cls.matchingSubjects.length - displaySubjects.length);

              const levelCardTheme: Record<
                string,
                { bar: string; cardHover: string; headingHover: string }
              > = {
                PRIMARY: {
                  bar: "bg-[#0F766E] dark:bg-[#5EEAD4]",
                  cardHover:
                    "hover:border-[#0F766E] hover:bg-[#F0FBF9] dark:hover:border-[#5EEAD4] dark:hover:bg-[#163858]",
                  headingHover:
                    "group-hover:text-[#0F766E] dark:group-hover:text-[#5EEAD4]",
                },
                MIDDLE: {
                  bar: "bg-[#0B1B3A] dark:bg-[#38BDF8]",
                  cardHover:
                    "hover:border-[#0B1B3A] hover:bg-[#F1F5F9] dark:hover:border-[#38BDF8] dark:hover:bg-[#16305E]",
                  headingHover:
                    "group-hover:text-[#0B1B3A] dark:group-hover:text-[#38BDF8]",
                },
                MATRIC: {
                  bar: "bg-[#FF6B5E] dark:bg-[#FF8A7F]",
                  cardHover:
                    "hover:border-[#FF6B5E] hover:bg-[#FFF5F4] dark:hover:border-[#FF8A7F] dark:hover:bg-[#2A2348]",
                  headingHover:
                    "group-hover:text-[#C83B2E] dark:group-hover:text-[#FF8A7F]",
                },
                INTERMEDIATE: {
                  bar: "bg-gradient-to-r from-[#0F766E] to-[#FF6B5E] dark:from-[#5EEAD4] dark:to-[#FF6B5E]",
                  cardHover:
                    "hover:border-[#0F766E] hover:bg-[#E6F7F5]/60 dark:hover:border-[#5EEAD4] dark:hover:bg-[#1A335C]",
                  headingHover:
                    "group-hover:text-[#0F766E] dark:group-hover:text-[#5EEAD4]",
                },
              };
              const cardTheme =
                levelCardTheme[cls.level.toUpperCase()] ||
                levelCardTheme.INTERMEDIATE;

              return (
                <div
                  key={cls.id}
                  className={`group relative overflow-hidden rounded-3xl p-5 flex flex-col justify-between gap-4 border border-[#CBD5E1] dark:border-[#334B78] bg-white dark:bg-[#152A52] shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 ${cardTheme.cardHover}`}
                >
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-1.5 ${cardTheme.bar}`}
                  />
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1]">
                        {mediumLabel}
                      </span>
                    </div>

                    <div>
                      <h3
                        className={`text-lg font-heading font-extrabold text-[#0B1B3A] dark:text-[#F8FAFC] transition-colors ${cardTheme.headingHover}`}
                      >
                        {cls.name}
                      </h3>
                      <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                        {cls.matchingSubjects.length} subject
                        {cls.matchingSubjects.length === 1 ? "" : "s"} available
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {displaySubjects.map((sub) => (
                        <span
                          key={sub.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white text-[#0B1B3A] border border-[#CBD5E1] dark:bg-[#0B1B3A]/70 dark:text-[#F8FAFC] dark:border-[#334B78]"
                        >
                          <BookOpen className="w-3 h-3 text-[#0F766E] dark:text-[#5EEAD4] shrink-0" />
                          <span>{sub.name}</span>
                        </span>
                      ))}
                      {extraCount > 0 && (
                        <Link
                          href="/school-education"
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#E6F7F5] text-[#0F766E] border border-[#99F6E4] dark:bg-[#0F766E]/30 dark:text-[#5EEAD4] dark:border-[#5EEAD4]/40 hover:bg-[#FF6B5E] hover:text-[#0B1B3A] hover:border-[#FF6B5E] transition-colors"
                        >
                          +{extraCount} more
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Online, Recorded & Practical Buttons (shared .smwa-mode-btn style) */}
                  <div className="pt-3 border-t border-slate-200/70 dark:border-[#334B78] grid grid-cols-3 gap-2">
                    <Link
                      href={`/online-courses?medium=${queryMedium}&grade=${cls.grade}`}
                      className="smwa-mode-btn min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition-colors"
                    >
                      <Video className="w-3.5 h-3.5 shrink-0" />
                      <span>Online</span>
                    </Link>
                    <Link
                      href={`/recorded-courses?medium=${queryMedium}&grade=${cls.grade}`}
                      className="smwa-mode-btn min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition-colors"
                    >
                      <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Recorded</span>
                    </Link>
                    <Link
                      href={`/practical-courses?medium=${queryMedium}&grade=${cls.grade}`}
                      className="smwa-mode-btn min-h-[38px] inline-flex items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition-colors"
                    >
                      <Wrench className="w-3.5 h-3.5 shrink-0" />
                      <span>Practical</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
