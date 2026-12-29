"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  XCircle,
  Link2,
  MousePointerClick,
} from "lucide-react";
import {
  ClassTwoActivityItem,
  ClassTwoSubjectItem,
  computeActivityStars,
  evaluateTapAnswer,
  isPairMatch,
  orderRightColumnPairs,
  parseMatchingPayload,
  parseTapAnswerPayload,
} from "@/lib/class2-activities";
import { isRtlAudioLanguage } from "@/lib/class1-lessons";

const STORAGE_KEY = "sn_class2_solved_activities";

const SUBJECT_ICONS: Record<string, string> = {
  English: "🔤",
  Urdu: "📝",
  Mathematics: "🔢",
  "General Knowledge": "🌍",
  Islamiat: "🕌",
  "Nazra Quran": "📖",
};

const SUBJECT_SHORT: Record<string, string> = {
  Mathematics: "Math",
};

export function ClassTwoActivitiesClient({
  subjects,
}: {
  subjects: ClassTwoSubjectItem[];
}) {
  const [activeSubjectId, setActiveSubjectId] = useState(subjects[0]?.id || "");
  const [modeFilter, setModeFilter] = useState<"ALL" | "MATCHING" | "TAP_ANSWER">("ALL");
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSolvedIds(parsed.filter((x) => typeof x === "string"));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const markSolved = (activityId: string) => {
    setSolvedIds((prev) => {
      if (prev.includes(activityId)) return prev;
      const updated = [...prev, activityId];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === activeSubjectId) || subjects[0],
    [subjects, activeSubjectId]
  );

  const totalActivities = useMemo(
    () => subjects.reduce((sum, s) => sum + s.activities.length, 0),
    [subjects]
  );
  const overall = computeActivityStars(solvedIds, totalActivities);

  const visibleActivities = (activeSubject?.activities || []).filter((a) =>
    modeFilter === "ALL" ? true : a.type === modeFilter
  );

  const speakText = (text: string, lang: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore browser speech failures
    }
  };

  return (
    <div className="space-y-6">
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
            <span>Class 2 • Matching &amp; Tap-the-Answer</span>
          </span>
        </div>

        <div className="glass-card px-4 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Activity Stars
            </div>
            <div className="text-sm font-heading font-extrabold text-[#0B1B3A]">
              {overall.completed} / {overall.total} Solved ({overall.percent}%)
            </div>
          </div>
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {subjects.map((subject) => {
          const selected = subject.id === activeSubject?.id;
          const label = SUBJECT_SHORT[subject.name] || subject.name;
          const doneCount = subject.activities.filter((a) => solvedIds.includes(a.id)).length;
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => setActiveSubjectId(subject.id)}
              className={`p-3.5 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 min-h-[100px] justify-center ${
                selected
                  ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-lg -translate-y-0.5"
                  : "bg-white/90 hover:bg-white text-[#0B1B3A] border-slate-200/80 hover:border-[#FF6B5E]/50"
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden="true">
                {SUBJECT_ICONS[subject.name] || "📘"}
              </span>
              <span className="text-xs sm:text-sm font-heading font-extrabold leading-tight">
                {label}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selected ? "bg-white/15 text-[#5EEAD4]" : "bg-slate-100 text-slate-600"
                }`}
              >
                {doneCount}/{subject.activities.length} ★
              </span>
            </button>
          );
        })}
      </div>

      {/* Activity Type Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "ALL" as const, label: "All Activities" },
          { key: "MATCHING" as const, label: "Matching Pairs", icon: Link2 },
          { key: "TAP_ANSWER" as const, label: "Tap the Answer", icon: MousePointerClick },
        ].map((pill) => {
          const active = modeFilter === pill.key;
          const Icon = pill.icon;
          return (
            <button
              key={pill.key}
              type="button"
              onClick={() => setModeFilter(pill.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                active
                  ? "bg-[#FF6B5E] text-[#0B1B3A] border-[#FF6B5E] shadow-sm"
                  : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/50"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{pill.label}</span>
            </button>
          );
        })}
      </div>

      {/* Activities List */}
      <div className="space-y-6">
        {visibleActivities.map((activity) =>
          activity.type === "MATCHING" ? (
            <MatchingActivityCard
              key={activity.id}
              activity={activity}
              isSolved={solvedIds.includes(activity.id)}
              onSolved={() => markSolved(activity.id)}
              onSpeak={() => speakText(activity.prompt, activity.language)}
            />
          ) : (
            <TapAnswerActivityCard
              key={activity.id}
              activity={activity}
              isSolved={solvedIds.includes(activity.id)}
              onSolved={() => markSolved(activity.id)}
              onSpeak={(text) => speakText(text, activity.language)}
            />
          )
        )}
      </div>
    </div>
  );
}

function MatchingActivityCard({
  activity,
  isSolved,
  onSolved,
  onSpeak,
}: {
  activity: ClassTwoActivityItem;
  isSolved: boolean;
  onSolved: () => void;
  onSpeak: () => void;
}) {
  const payload = useMemo(() => parseMatchingPayload(activity.payloadJson), [activity.payloadJson]);
  const rightItems = useMemo(() => orderRightColumnPairs(payload.pairs), [payload.pairs]);
  const isRtl = isRtlAudioLanguage(activity.language);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleRightTap = (rightId: string) => {
    if (!selectedLeft) {
      setFeedback({ ok: false, text: "First tap an item on the left side!" });
      return;
    }
    if (isPairMatch(selectedLeft, rightId)) {
      const next = matchedIds.includes(rightId) ? matchedIds : [...matchedIds, rightId];
      setMatchedIds(next);
      setSelectedLeft(null);
      if (next.length === payload.pairs.length) {
        setFeedback({ ok: true, text: "Amazing! You matched every pair and earned a Gold Star!" });
        onSolved();
      } else {
        setFeedback({ ok: true, text: "Great match! Keep going!" });
      }
    } else {
      setFeedback({ ok: false, text: "Not quite — try matching a different pair!" });
      setSelectedLeft(null);
    }
  };

  const reset = () => {
    setSelectedLeft(null);
    setMatchedIds([]);
    setFeedback(null);
  };

  return (
    <div className="glass-card p-6 sm:p-8 space-y-5 border-2 border-blue-200/80">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
              Matching Game
            </span>
            {isSolved && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                Star Earned
              </span>
            )}
          </div>
          <h3 className={`text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A] ${isRtl && /[؀-ۿ]/.test(activity.title) ? "font-urdu" : ""}`}>
            {activity.title}
          </h3>
          <p className={`text-sm text-slate-600 ${isRtl && /[؀-ۿ]/.test(activity.prompt) ? "font-urdu text-base" : ""}`}>
            {activity.prompt}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSpeak}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-50 text-[#0F766E] border border-orange-200 text-xs font-bold cursor-pointer hover:bg-orange-100"
          >
            <Volume2 className="w-4 h-4" />
            <span>Listen</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-slate-700 border border-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-50"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-3">
          {payload.pairs.map((pair) => {
            const matched = matchedIds.includes(pair.id);
            const selected = selectedLeft === pair.id;
            return (
              <button
                key={`left-${pair.id}`}
                type="button"
                disabled={matched}
                onClick={() => {
                  setSelectedLeft(pair.id);
                  setFeedback(null);
                }}
                dir={isRtl && /[؀-ۿ]/.test(pair.left) ? "rtl" : "ltr"}
                className={`w-full px-5 py-4 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer flex items-center justify-between ${
                  matched
                    ? "bg-emerald-50 border-emerald-400 text-emerald-900 cursor-default"
                    : selected
                    ? "bg-[#0B1B3A] border-[#FF6B5E] text-white shadow-md scale-[1.01]"
                    : "bg-white border-slate-200 text-[#0B1B3A] hover:border-[#FF6B5E]/60"
                } ${isRtl && /[؀-ۿ]/.test(pair.left) ? "font-urdu text-xl" : ""}`}
              >
                <span>{pair.left}</span>
                {matched && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          {rightItems.map((pair) => {
            const matched = matchedIds.includes(pair.id);
            return (
              <button
                key={`right-${pair.id}`}
                type="button"
                disabled={matched}
                onClick={() => handleRightTap(pair.id)}
                dir={isRtl && /[؀-ۿ]/.test(pair.right) ? "rtl" : "ltr"}
                className={`w-full px-5 py-4 rounded-2xl border-2 font-bold text-base transition-all cursor-pointer flex items-center justify-between ${
                  matched
                    ? "bg-emerald-50 border-emerald-400 text-emerald-900 cursor-default"
                    : "bg-orange-50/40 border-orange-200 text-[#0B1B3A] hover:bg-orange-50 hover:border-[#FF6B5E]"
                } ${isRtl && /[؀-ۿ]/.test(pair.right) ? "font-urdu text-xl" : ""}`}
              >
                <span>{pair.right}</span>
                {matched && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 border ${
            feedback.ok
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-amber-50 text-amber-900 border-amber-200"
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

function TapAnswerActivityCard({
  activity,
  isSolved,
  onSolved,
  onSpeak,
}: {
  activity: ClassTwoActivityItem;
  isSolved: boolean;
  onSolved: () => void;
  onSpeak: (text: string) => void;
}) {
  const payload = useMemo(() => parseTapAnswerPayload(activity.payloadJson), [activity.payloadJson]);
  const isRtl = isRtlAudioLanguage(activity.language);

  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);

  if (!payload) return null;

  const isCorrect = pickedIndex !== null && evaluateTapAnswer(pickedIndex, payload.correctIndex);

  const handlePick = (idx: number) => {
    setPickedIndex(idx);
    if (evaluateTapAnswer(idx, payload.correctIndex)) {
      onSolved();
    }
  };

  return (
    <div className="glass-card p-6 sm:p-8 space-y-5 border-2 border-orange-200/80">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800">
              Tap the Answer
            </span>
            {isSolved && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                Star Earned
              </span>
            )}
          </div>
          <h3 className={`text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A] ${isRtl && /[؀-ۿ]/.test(activity.title) ? "font-urdu" : ""}`}>
            {activity.title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSpeak(payload.question)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-50 text-[#0F766E] border border-orange-200 text-xs font-bold cursor-pointer hover:bg-orange-100"
          >
            <Volume2 className="w-4 h-4" />
            <span>Read</span>
          </button>
          {payload.hint && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold cursor-pointer hover:bg-blue-100"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Hint</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Box */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-orange-50/50 border border-slate-200 p-5 flex items-center gap-4">
        <span className="text-4xl sm:text-5xl shrink-0" aria-hidden="true">
          {payload.emoji}
        </span>
        <p
          dir={isRtl && /[؀-ۿ]/.test(payload.question) ? "rtl" : "ltr"}
          className={`text-lg sm:text-xl font-extrabold text-[#0B1B3A] ${
            isRtl && /[؀-ۿ]/.test(payload.question) ? "font-urdu text-2xl" : ""
          }`}
        >
          {payload.question}
        </p>
      </div>

      {showHint && payload.hint && (
        <div className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs sm:text-sm font-medium text-blue-900">
          💡 <strong>Hint:</strong> {payload.hint}
        </div>
      )}

      {/* Big Answer Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {payload.options.map((opt, idx) => {
          const picked = pickedIndex === idx;
          const correctPick = picked && idx === payload.correctIndex;
          const wrongPick = picked && idx !== payload.correctIndex;
          return (
            <button
              key={`${activity.id}-opt-${idx}`}
              type="button"
              onClick={() => handlePick(idx)}
              dir={isRtl && /[؀-ۿ]/.test(opt) ? "rtl" : "ltr"}
              className={`min-h-[68px] px-4 py-4 rounded-2xl border-2 font-heading font-extrabold text-lg transition-all cursor-pointer active:scale-95 ${
                correctPick
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-lg"
                  : wrongPick
                  ? "bg-rose-50 text-rose-800 border-rose-400"
                  : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E] hover:bg-orange-50/40"
              } ${isRtl && /[؀-ۿ]/.test(opt) ? "font-urdu text-2xl" : ""}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {pickedIndex !== null && (
        <div
          className={`px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 border ${
            isCorrect
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {isCorrect ? (
            <>
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Awesome! Correct answer — you earned a Gold Star!</span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 shrink-0" />
              <span>Good try! Tap another button to find the right answer.</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
