"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Volume2,
  Square,
  ChevronLeft,
  ChevronRight,
  Star,
  Turtle,
  Sparkles,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  VolumeX,
} from "lucide-react";
import {
  ClassOneSubjectItem,
  computeStarsProgress,
  getAudioLanguageLabel,
  getCardThemeStyle,
  isRtlAudioLanguage,
} from "@/lib/class1-lessons";

const STARS_STORAGE_KEY = "sn_class1_learned_lessons";

const SUBJECT_ICONS: Record<string, string> = {
  English: "🔤",
  Urdu: "📝",
  Mathematics: "🔢",
  "General Knowledge": "🌍",
  Islamiat: "🕌",
  "Nazra Quran": "📖",
};

const SUBJECT_SHORT_LABELS: Record<string, string> = {
  Mathematics: "Math",
};

export function ClassOnePictureLessonsClient({
  subjects,
}: {
  subjects: ClassOneSubjectItem[];
}) {
  const [activeSubjectId, setActiveSubjectId] = useState<string>(
    subjects[0]?.id || ""
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [slowMode, setSlowMode] = useState<boolean>(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [learnedIds, setLearnedIds] = useState<string[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STARS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setLearnedIds(parsed.filter((x) => typeof x === "string"));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === activeSubjectId) || subjects[0],
    [subjects, activeSubjectId]
  );

  const lessons = activeSubject?.lessons || [];
  const activeLesson = lessons[activeIndex] || lessons[0];
  const allLessonsCount = useMemo(
    () => subjects.reduce((sum, s) => sum + s.lessons.length, 0),
    [subjects]
  );
  const overallProgress = computeStarsProgress(learnedIds, allLessonsCount);

  const handleSelectSubject = (subjectId: string) => {
    stopAllAudio();
    setAudioNotice(null);
    setActiveSubjectId(subjectId);
    setActiveIndex(0);
  };

  const handleNavigate = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= lessons.length) return;
    stopAllAudio();
    setAudioNotice(null);
    setActiveIndex(nextIdx);
  };

  const handleToggleLearned = (lessonId: string) => {
    setLearnedIds((prev) => {
      const exists = prev.includes(lessonId);
      const updated = exists ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
      try {
        window.localStorage.setItem(STARS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const handlePlayAudio = () => {
    if (!activeLesson) return;

    if (isSpeaking) {
      stopAllAudio();
      return;
    }

    setAudioNotice(null);

    // 1. If a real recorded MP3/audioUrl exists, play it natively
    if (activeLesson.audioUrl) {
      try {
        const audio = new Audio(activeLesson.audioUrl);
        audio.playbackRate = slowMode ? 0.75 : 1.0;
        audioRef.current = audio;
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => {
          setIsSpeaking(false);
          setAudioNotice("Audio clip could not be loaded.");
        };
        setIsSpeaking(true);
        audio.play().catch(() => {
          setIsSpeaking(false);
          setAudioNotice("Tap Listen again to allow audio playback.");
        });
        return;
      } catch {
        // fall through to speech synthesis
      }
    }

    // 2. Built-in browser Speech Synthesis audio fallback
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setAudioNotice("Audio reading is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeLesson.audioText);
      utterance.lang = activeLesson.language;
      utterance.rate = slowMode ? 0.72 : 0.92;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = activeLesson.language.slice(0, 2).toLowerCase();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === activeLesson.language.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        setAudioNotice("Could not play audio on this device. Check volume settings.");
      };

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
      setAudioNotice("Could not start audio playback on this browser.");
    }
  };

  if (!activeSubject || !activeLesson) {
    return (
      <div className="glass-card p-10 text-center space-y-3">
        <BookOpen className="w-10 h-10 text-[#FF6B5E] mx-auto" />
        <h2 className="text-xl font-heading font-bold text-[#0B1B3A]">
          No Class 1 Picture Lessons Yet
        </h2>
        <p className="text-sm text-slate-600">
          Run the Class 1 seed script or add picture lessons from the Admin panel.
        </p>
      </div>
    );
  }

  const theme = getCardThemeStyle(activeLesson.cardTheme);
  const isRtl = isRtlAudioLanguage(activeLesson.language);
  const isLearned = learnedIds.includes(activeLesson.id);
  const subjectLearnedCount = lessons.filter((l) => learnedIds.includes(l.id)).length;

  return (
    <div className="space-y-6">
      {/* Top Bar: Back + Star Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/school-education"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-slate-200 text-xs font-bold text-[#0B1B3A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to School</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 text-[#0F766E] border border-orange-200 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Class 1 • Picture & Audio Lessons</span>
          </span>
        </div>

        {/* Gold Star Counter */}
        <div className="glass-card px-4 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              My Gold Stars
            </div>
            <div className="text-sm font-heading font-extrabold text-[#0B1B3A]">
              {overallProgress.completed} / {overallProgress.total} Learned ({overallProgress.percent}%)
            </div>
          </div>
        </div>
      </div>

      {/* Subject Selector Grid (All 6 Class 1 Subjects) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {subjects.map((subject) => {
          const isSelected = subject.id === activeSubject.id;
          const shortName = SUBJECT_SHORT_LABELS[subject.name] || subject.name;
          const doneInSubject = subject.lessons.filter((l) => learnedIds.includes(l.id)).length;
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => handleSelectSubject(subject.id)}
              className={`p-3.5 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 min-h-[104px] justify-center ${
                isSelected
                  ? "bg-[#0B1B3A] text-white border-[#FF6B5E] shadow-lg -translate-y-0.5"
                  : "bg-white/90 hover:bg-white text-[#0B1B3A] border-slate-200/80 hover:border-[#FF6B5E]/50"
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden="true">
                {SUBJECT_ICONS[subject.name] || "📘"}
              </span>
              <span className="text-xs sm:text-sm font-heading font-extrabold leading-tight">
                {shortName}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isSelected
                    ? "bg-white/15 text-[#5EEAD4]"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {doneInSubject}/{subject.lessons.length} ★
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Picture Card */}
      <div
        className={`rounded-3xl border-2 bg-gradient-to-br ${theme.bg} ${theme.border} p-6 sm:p-10 shadow-xl transition-all`}
      >
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${theme.badge}`}>
              {activeSubject.name}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/80 text-slate-700 border border-slate-200">
              {getAudioLanguageLabel(activeLesson.language)}
            </span>
          </div>

          <div className="text-xs font-bold text-slate-600 bg-white/75 px-3 py-1 rounded-full border border-slate-200/70">
            Lesson {activeIndex + 1} of {lessons.length} • {subjectLearnedCount}/{lessons.length} Stars
          </div>
        </div>

        {/* Center Picture + Text Area */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Picture Frame */}
          <div className="md:col-span-5 flex flex-col items-center justify-center">
            <div className="w-full max-w-[260px] aspect-square rounded-3xl bg-white/90 border-4 border-white shadow-lg flex items-center justify-center p-4 overflow-hidden">
              {activeLesson.imageUrl ? (
                <img
                  src={activeLesson.imageUrl}
                  alt={activeLesson.title}
                  className="w-full h-full object-contain rounded-2xl"
                />
              ) : (
                <span
                  className="text-7xl sm:text-8xl select-none leading-none text-center"
                  role="img"
                  aria-label={activeLesson.title}
                >
                  {activeLesson.visualEmoji}
                </span>
              )}
            </div>
          </div>

          {/* Lesson Words & Controls */}
          <div className="md:col-span-7 space-y-5 text-center md:text-left">
            {activeLesson.titleNative && (
              <div
                dir={isRtl ? "rtl" : "ltr"}
                className={`font-extrabold text-[#0B1B3A] leading-snug ${
                  isRtl ? "font-urdu text-4xl sm:text-5xl py-2" : "font-heading text-4xl sm:text-5xl"
                }`}
              >
                {activeLesson.titleNative}
              </div>
            )}

            <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A]">
              {activeLesson.title}
            </h2>

            {activeLesson.description && (
              <p
                dir={isRtl && /[؀-ۿ]/.test(activeLesson.description) ? "rtl" : "ltr"}
                className={`text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl ${
                  isRtl && /[؀-ۿ]/.test(activeLesson.description) ? "font-urdu text-xl" : ""
                }`}
              >
                {activeLesson.description}
              </p>
            )}

            {/* Big Kid-Friendly Audio Buttons */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
              <button
                type="button"
                onClick={handlePlayAudio}
                className={`inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl text-base font-heading font-extrabold shadow-lg transition-all cursor-pointer active:scale-95 ${
                  isSpeaking
                    ? "bg-[#0B1B3A] text-white ring-4 ring-[#FF6B5E]/40"
                    : "bg-[#FF6B5E] hover:bg-[#0F766E] text-white"
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-5 h-5 fill-current" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-6 h-6" />
                    <span>Listen</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSlowMode((prev) => !prev)}
                className={`inline-flex items-center gap-2 px-4 py-4 rounded-2xl text-sm font-bold border-2 transition-all cursor-pointer ${
                  slowMode
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white/90 text-[#0B1B3A] border-slate-200 hover:border-blue-400"
                }`}
                aria-pressed={slowMode}
              >
                <Turtle className="w-5 h-5" />
                <span>Slow</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleLearned(activeLesson.id)}
                className={`inline-flex items-center gap-2 px-5 py-4 rounded-2xl text-sm font-bold border-2 transition-all cursor-pointer ${
                  isLearned
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                    : "bg-white/90 text-[#0B1B3A] border-amber-300 hover:bg-amber-50"
                }`}
              >
                {isLearned ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Star Earned!</span>
                  </>
                ) : (
                  <>
                    <Star className="w-5 h-5 text-amber-500" />
                    <span>I Learned It!</span>
                  </>
                )}
              </button>
            </div>

            {audioNotice && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900">
                <VolumeX className="w-4 h-4 shrink-0" />
                <span>{audioNotice}</span>
              </div>
            )}
          </div>
        </div>

        {/* Previous / Next Navigation + Mini Thumbnail Strip */}
        <div className="mt-8 pt-6 border-t border-slate-900/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => handleNavigate(activeIndex - 1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-[#0B1B3A] border border-slate-200 font-bold text-sm shadow-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Previous Picture</span>
          </button>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            {lessons.map((item, idx) => {
              const current = idx === activeIndex;
              const earned = learnedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(idx)}
                  aria-label={`Open lesson ${idx + 1}: ${item.title}`}
                  className={`w-11 h-11 rounded-xl border-2 text-lg flex items-center justify-center transition-all cursor-pointer relative ${
                    current
                      ? "bg-[#0B1B3A] border-[#FF6B5E] scale-110 shadow-md"
                      : "bg-white/90 border-slate-200 hover:border-[#FF6B5E]/60"
                  }`}
                >
                  <span>{item.visualEmoji.slice(0, 2)}</span>
                  {earned && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-[#0B1B3A] text-[10px] flex items-center justify-center font-bold">
                      ★
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={activeIndex >= lessons.length - 1}
            onClick={() => handleNavigate(activeIndex + 1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#0B1B3A] text-white font-bold text-sm shadow-sm hover:bg-[#132B5E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next Picture</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
