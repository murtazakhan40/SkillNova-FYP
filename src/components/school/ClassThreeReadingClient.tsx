"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Square,
  Star,
  Turtle,
  Volume2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  ClassThreeSubjectItem,
  computeReadingStars,
  countPassageWords,
  parseWordList,
} from "@/lib/class3-reading";
import { getAudioLanguageLabel, isRtlAudioLanguage } from "@/lib/class1-lessons";

const READ_STORAGE_KEY = "sn_class3_read_passages";
const WORDS_STORAGE_KEY = "sn_class3_practiced_words";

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

export function ClassThreeReadingClient({
  subjects,
}: {
  subjects: ClassThreeSubjectItem[];
}) {
  const [activeSubjectId, setActiveSubjectId] = useState(subjects[0]?.id || "");
  const [passageIdx, setPassageIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [practicedWords, setPracticedWords] = useState<string[]>([]);

  useEffect(() => {
    try {
      const r = window.localStorage.getItem(READ_STORAGE_KEY);
      if (r) {
        const parsed = JSON.parse(r);
        if (Array.isArray(parsed)) setReadIds(parsed.filter((x) => typeof x === "string"));
      }
      const w = window.localStorage.getItem(WORDS_STORAGE_KEY);
      if (w) {
        const parsed = JSON.parse(w);
        if (Array.isArray(parsed)) setPracticedWords(parsed.filter((x) => typeof x === "string"));
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === activeSubjectId) || subjects[0],
    [subjects, activeSubjectId]
  );

  const passages = activeSubject?.passages || [];
  const activePassage = passages[passageIdx] || passages[0];

  const totalPassages = useMemo(
    () => subjects.reduce((sum, s) => sum + s.passages.length, 0),
    [subjects]
  );
  const progress = computeReadingStars(readIds, totalPassages);

  const wordList = useMemo(
    () => (activePassage ? parseWordList(activePassage.wordListJson) : []),
    [activePassage]
  );

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakText = (text: string, lang: string, trackState = false) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = slowMode ? 0.72 : 0.92;
      const voices = window.speechSynthesis.getVoices();
      const prefix = lang.slice(0, 2).toLowerCase();
      const match =
        voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (match) u.voice = match;
      if (trackState) {
        u.onend = () => setIsSpeaking(false);
        u.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
      }
      window.speechSynthesis.speak(u);
    } catch {
      if (trackState) setIsSpeaking(false);
    }
  };

  const toggleReadPassage = (id: string) => {
    setReadIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  const markWordPracticed = (key: string, word: string, lang: string) => {
    speakText(word, lang, false);
    setPracticedWords((prev) => {
      if (prev.includes(key)) return prev;
      const updated = [...prev, key];
      try {
        window.localStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  };

  if (!activeSubject || !activePassage) {
    return (
      <div className="glass-card p-10 text-center space-y-3">
        <BookOpen className="w-10 h-10 text-[#FF6B5E] mx-auto" />
        <h2 className="text-xl font-heading font-bold text-[#0B1B3A]">
          No Class 3 Reading Passages Yet
        </h2>
      </div>
    );
  }

  const isRtl = isRtlAudioLanguage(activePassage.language);
  const isRead = readIds.includes(activePassage.id);
  const wordCount = countPassageWords(activePassage.passageText);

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
            <span>Class 3 • Reading Practice &amp; Word List</span>
          </span>
        </div>

        <div className="glass-card px-4 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Reading Stars
            </div>
            <div className="text-sm font-heading font-extrabold text-[#0B1B3A]">
              {progress.completed} / {progress.total} Read ({progress.percent}%)
            </div>
          </div>
        </div>
      </div>

      {/* Subject Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {subjects.map((subject) => {
          const selected = subject.id === activeSubject.id;
          const label = SUBJECT_SHORT[subject.name] || subject.name;
          const done = subject.passages.filter((p) => readIds.includes(p.id)).length;
          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => {
                stopSpeech();
                setActiveSubjectId(subject.id);
                setPassageIdx(0);
              }}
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
                {done}/{subject.passages.length} ★
              </span>
            </button>
          );
        })}
      </div>

      {/* Passage Selector */}
      <div className="flex flex-wrap gap-2">
        {passages.map((p, idx) => {
          const active = idx === passageIdx;
          const done = readIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                stopSpeech();
                setPassageIdx(idx);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border-2 transition-all cursor-pointer ${
                active
                  ? "bg-[#FF6B5E] text-[#0B1B3A] border-[#FF6B5E] shadow-sm"
                  : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
              }`}
            >
              <span>{p.emoji}</span>
              <span className={isRtl && /[؀-ۿ]/.test(p.title) ? "font-urdu" : ""}>{p.title}</span>
              {done && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Main Layout: Reading Card + Interactive Word List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Reading Passage Card */}
        <div className="lg:col-span-7 glass-card p-6 sm:p-8 space-y-5 border-2 border-blue-200/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                {activeSubject.name}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                {activePassage.difficulty} • {wordCount} words
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-[#0F766E]">
                {getAudioLanguageLabel(activePassage.language)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLargeText((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0B1B3A] cursor-pointer hover:bg-slate-50"
            >
              {largeText ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              <span>{largeText ? "Normal Text" : "Bigger Text"}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-4xl" aria-hidden="true">
              {activePassage.emoji}
            </span>
            <h2
              dir={isRtl && /[؀-ۿ]/.test(activePassage.title) ? "rtl" : "ltr"}
              className={`text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] ${
                isRtl && /[؀-ۿ]/.test(activePassage.title) ? "font-urdu" : ""
              }`}
            >
              {activePassage.title}
            </h2>
          </div>

          {/* Reading Body */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-slate-200/80 p-6">
            <p
              dir={isRtl ? "rtl" : "ltr"}
              className={`text-[#0B1B3A] leading-loose ${
                isRtl
                  ? largeText
                    ? "font-urdu text-3xl sm:text-4xl"
                    : "font-urdu text-2xl sm:text-3xl"
                  : largeText
                  ? "text-xl sm:text-2xl font-medium"
                  : "text-lg sm:text-xl font-medium"
              }`}
            >
              {activePassage.passageText}
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() =>
                isSpeaking
                  ? stopSpeech()
                  : speakText(activePassage.passageText, activePassage.language, true)
              }
              className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-heading font-extrabold shadow-md cursor-pointer transition-all ${
                isSpeaking
                  ? "bg-[#0B1B3A] text-white ring-4 ring-[#FF6B5E]/40"
                  : "bg-[#FF6B5E] hover:bg-[#0F766E] text-white"
              }`}
            >
              {isSpeaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-5 h-5" />}
              <span>{isSpeaking ? "Stop Reading" : "Read Aloud"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSlowMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl text-sm font-bold border-2 cursor-pointer ${
                slowMode
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-[#0B1B3A] border-slate-200 hover:border-blue-400"
              }`}
            >
              <Turtle className="w-4 h-4" />
              <span>Slow</span>
            </button>

            <button
              type="button"
              onClick={() => toggleReadPassage(activePassage.id)}
              className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold border-2 cursor-pointer ${
                isRead
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-[#0B1B3A] border-amber-300 hover:bg-amber-50"
              }`}
            >
              {isRead ? <CheckCircle2 className="w-5 h-5" /> : <Star className="w-5 h-5 text-amber-500" />}
              <span>{isRead ? "Star Earned!" : "I Read This!"}</span>
            </button>
          </div>
        </div>

        {/* Interactive Word List Panel */}
        <div className="lg:col-span-5 glass-card p-6 space-y-4 border-2 border-orange-200/70">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
                Word List ({wordList.length})
              </h3>
              <p className="text-xs text-slate-600">
                Tap any word to hear it aloud and mark it practiced.
              </p>
            </div>
            <BookOpen className="w-5 h-5 text-[#FF6B5E] shrink-0" />
          </div>

          <div className="space-y-3">
            {wordList.map((item) => {
              const key = `${activePassage.id}:${item.word}`;
              const practiced = practicedWords.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => markWordPracticed(key, item.word, activePassage.language)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    practiced
                      ? "bg-emerald-50/80 border-emerald-300"
                      : "bg-white border-slate-200 hover:border-[#FF6B5E]"
                  }`}
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        dir={isRtl && /[؀-ۿ]/.test(item.word) ? "rtl" : "ltr"}
                        className={`font-extrabold text-[#0B1B3A] ${
                          isRtl && /[؀-ۿ]/.test(item.word) ? "font-urdu text-2xl" : "text-base"
                        }`}
                      >
                        {item.word}
                      </span>
                      {item.pronunciation && (
                        <span className="text-[11px] font-bold text-[#0F766E] bg-orange-50 px-2 py-0.5 rounded-full">
                          {item.pronunciation}
                        </span>
                      )}
                    </div>
                    <p
                      dir={isRtl && /[؀-ۿ]/.test(item.meaning) ? "rtl" : "ltr"}
                      className={`text-xs sm:text-sm text-slate-600 ${
                        isRtl && /[؀-ۿ]/.test(item.meaning) ? "font-urdu text-base" : ""
                      }`}
                    >
                      {item.meaning}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 pt-1">
                    <Volume2 className="w-4 h-4 text-[#FF6B5E]" />
                    {practiced && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
