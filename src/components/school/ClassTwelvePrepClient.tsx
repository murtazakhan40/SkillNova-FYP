"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Compass,
  GraduationCap,
  ListChecks,
} from "lucide-react";
import {
  CLASS12_REVISION_PLAN,
  ENTRY_TEST_GUIDES,
  computeExamCountdown,
  computeRevisionPercent,
} from "@/lib/class12-prep";

const EXAM_DATE_KEY = "sn_class12_exam_date";
const REVISION_KEY = "sn_class12_revision_done";
const DEFAULT_EXAM_DATE = "2027-05-15";

export function ClassTwelvePrepClient() {
  const [examDate, setExamDate] = useState(DEFAULT_EXAM_DATE);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    setNowMs(Date.now());
    try {
      const savedDate = window.localStorage.getItem(EXAM_DATE_KEY);
      if (savedDate && /^\d{4}-\d{2}-\d{2}$/.test(savedDate)) {
        setExamDate(savedDate);
      }
      const savedRev = window.localStorage.getItem(REVISION_KEY);
      if (savedRev) {
        const parsed = JSON.parse(savedRev);
        if (Array.isArray(parsed)) setCheckedIds(parsed.filter((x) => typeof x === "string"));
      }
    } catch {
      // ignore storage errors
    }

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleDateChange = (nextDate: string) => {
    setExamDate(nextDate);
    try {
      window.localStorage.setItem(EXAM_DATE_KEY, nextDate);
    } catch {
      // ignore storage errors
    }
  };

  const toggleRevision = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(REVISION_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const countdown =
    nowMs !== null
      ? computeExamCountdown(examDate, nowMs)
      : { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };

  const revPercent = computeRevisionPercent(checkedIds, CLASS12_REVISION_PLAN.length);

  return (
    <div className="space-y-8 pt-2">
      {/* 1. Board Exam Countdown */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0B1B3A] via-[#132B5E] to-[#0B1B3A] text-white p-6 sm:p-8 space-y-6 shadow-xl border border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B5E]/20 text-[#5EEAD4] text-xs font-bold border border-[#FF6B5E]/40">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Board Exam Countdown (HSSC Part-II)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-extrabold">
              Countdown to Your Final Board Exams
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Set your exact board date sheet start date to track every day left.
            </p>
          </div>

          <div className="space-y-1 shrink-0">
            <label htmlFor="c12-exam-date" className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Target Exam Date
            </label>
            <input
              id="c12-exam-date"
              type="date"
              value={examDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/25 text-white text-sm font-bold focus:outline-none focus:border-[#FF6B5E]"
            />
          </div>
        </div>

        {countdown.isPast ? (
          <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-sm font-bold text-emerald-200 text-center">
            Exam day has arrived or passed! Best of luck — stay calm and confident!
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: "Days", value: countdown.days },
              { label: "Hours", value: countdown.hours },
              { label: "Minutes", value: countdown.minutes },
              { label: "Seconds", value: countdown.seconds },
            ].map((unit) => (
              <div
                key={unit.label}
                className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center backdrop-blur-md"
              >
                <div className="text-3xl sm:text-4xl font-heading font-extrabold text-[#5EEAD4] tabular-nums">
                  {String(unit.value).padStart(2, "0")}
                </div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mt-1">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Interactive Board Revision Plan */}
      <section className="glass-card p-6 sm:p-8 space-y-5 border-2 border-slate-200/80">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF6B5E] text-[#0B1B3A] flex items-center justify-center">
              <ListChecks className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A]">
                Step-by-Step Revision Plan
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Check off each phase as you complete your Class 12 board preparation.
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm font-heading font-extrabold text-[#0B1B3A]">
              {checkedIds.length} / {CLASS12_REVISION_PLAN.length} Done ({revPercent}%)
            </div>
            <div className="w-40 h-2 rounded-full bg-slate-100 overflow-hidden mt-1">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${revPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {CLASS12_REVISION_PLAN.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleRevision(item.id)}
                className={`text-left p-4 rounded-2xl border-2 flex items-start gap-3 transition-all cursor-pointer ${
                  done
                    ? "bg-emerald-50/70 border-emerald-300"
                    : "bg-white border-slate-200 hover:border-[#FF6B5E]/60"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-[#FF6B5E] uppercase tracking-wider">
                    {item.phase}
                  </div>
                  <div
                    className={`text-sm font-heading font-extrabold ${
                      done ? "line-through text-slate-500" : "text-[#0B1B3A]"
                    }`}
                  >
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. University Entry Test Guidance */}
      <section className="glass-card p-6 sm:p-8 space-y-5 border-2 border-blue-200/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B1B3A] text-[#5EEAD4] flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A]">
              University Entry Test Guidance (Pakistan)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Match your Class 12 group to the exact university entrance tests and focus subjects.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ENTRY_TEST_GUIDES.map((guide) => (
            <div
              key={guide.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0B1B3A] text-[#5EEAD4]">
                  <Compass className="w-3 h-3" />
                  {guide.groupName}
                </span>
                <h3 className="text-base font-heading font-extrabold text-[#0B1B3A]">
                  {guide.testNames}
                </h3>
                <p className="text-xs text-slate-600">
                  <strong>Degrees:</strong> {guide.targetDegrees}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {guide.focusSubjects.map((sub) => (
                    <span
                      key={sub}
                      className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-700 bg-orange-50/70 border border-orange-100 p-3 rounded-xl">
                <strong>Prep Tip:</strong> {guide.tip}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
