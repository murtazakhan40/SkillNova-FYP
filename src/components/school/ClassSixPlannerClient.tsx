"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Languages,
  Plus,
  Sparkles,
  Trash2,
  AlertCircle,
} from "lucide-react";
import {
  CLASS6_CORE_SUBJECTS,
  CLASS6_OPTIONAL_SUBJECTS,
  HomeworkPriority,
  HomeworkTask,
  computePlannerStats,
  getHomeworkStatus,
  sortHomeworkByDueDate,
} from "@/lib/class6-planner";

const TASKS_KEY = "sn_class6_homework_tasks";
const LANG_KEY = "sn_class6_optional_lang";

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

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function ClassSixPlannerClient() {
  const [todayIso, setTodayIso] = useState("2026-12-29");
  const [optionalLang, setOptionalLang] = useState<string>("Arabic");
  const [tasks, setTasks] = useState<HomeworkTask[]>([]);
  const [filterSubject, setFilterSubject] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PENDING" | "DONE">("ALL");

  // New homework form state
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<string>("English");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<HomeworkPriority>("MEDIUM");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const iso = getTodayIso();
    setTodayIso(iso);
    setDueDate(iso);

    try {
      const savedLang = window.localStorage.getItem(LANG_KEY);
      if (savedLang === "Arabic" || savedLang === "Pashto" || savedLang === "None") {
        setOptionalLang(savedLang);
      }
      const savedTasks = window.localStorage.getItem(TASKS_KEY);
      if (savedTasks) {
        const parsed = JSON.parse(savedTasks);
        if (Array.isArray(parsed)) setTasks(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistTasks = (next: HomeworkTask[]) => {
    setTasks(next);
    try {
      window.localStorage.setItem(TASKS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleSelectOptional = (lang: string) => {
    setOptionalLang(lang);
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  };

  const availableSubjects = useMemo(() => {
    const list: string[] = [...CLASS6_CORE_SUBJECTS];
    if (optionalLang === "Arabic" || optionalLang === "Pashto") {
      list.push(optionalLang);
    }
    return list;
  }, [optionalLang]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const newTask: HomeworkTask = {
      id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      title: trimmed,
      subject,
      dueDate: dueDate || todayIso,
      priority,
      notes: notes.trim() || undefined,
      completed: false,
    };
    persistTasks([newTask, ...tasks]);
    setTitle("");
    setNotes("");
    setPriority("MEDIUM");
  };

  const toggleDone = (id: string) => {
    persistTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    persistTasks(tasks.filter((t) => t.id !== id));
  };

  const stats = computePlannerStats(tasks, todayIso);

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((t) => {
      if (filterSubject !== "ALL" && t.subject !== filterSubject) return false;
      if (filterStatus === "PENDING" && t.completed) return false;
      if (filterStatus === "DONE" && !t.completed) return false;
      return true;
    });
    return sortHomeworkByDueDate(filtered);
  }, [tasks, filterSubject, filterStatus]);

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
            <span>Class 6 • Middle School &amp; Homework Planner</span>
          </span>
        </div>

        {/* Summary Counter */}
        <div className="glass-card px-4 py-2.5 flex items-center gap-4 text-xs font-bold">
          <span className="text-[#0B1B3A]">Total: {stats.total}</span>
          <span className="text-emerald-700">Done: {stats.done}</span>
          <span className="text-[#0F766E]">Pending: {stats.pending}</span>
          {stats.overdue > 0 && <span className="text-rose-700">Overdue: {stats.overdue}</span>}
        </div>
      </div>

      {/* Subjects + Optional Arabic/Pashto Selector */}
      <section className="glass-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-heading font-extrabold text-[#0B1B3A]">
              Class 6 Subjects ({availableSubjects.length})
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              8 compulsory subjects plus your choice of optional language: Arabic or Pashto.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Languages className="w-4 h-4 text-[#FF6B5E]" />
            <span className="text-xs font-bold text-slate-700">Optional Language:</span>
            {[...CLASS6_OPTIONAL_SUBJECTS, "None"].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleSelectOptional(lang)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  optionalLang === lang
                    ? "bg-[#0B1B3A] text-white border-[#FF6B5E]"
                    : "bg-white text-[#0B1B3A] border-slate-200 hover:border-[#FF6B5E]/60"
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
            const label = sub === "Mathematics" ? "Math" : sub === "Computer Education" ? "Computer" : sub;
            return (
              <div
                key={sub}
                className={`p-3.5 rounded-2xl border-2 flex items-center gap-2.5 ${
                  isOptional
                    ? "bg-orange-50/70 border-orange-200 text-[#0B1B3A]"
                    : "bg-white border-slate-200 text-[#0B1B3A]"
                }`}
              >
                <span className="text-xl" aria-hidden="true">
                  {SUBJECT_ICONS[sub] || "📘"}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-heading font-extrabold truncate">{label}</div>
                  <div className="text-[10px] font-semibold text-slate-500">
                    {isOptional ? "Optional" : "Compulsory"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Homework Planner Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add Task Form */}
        <form
          onSubmit={handleAddTask}
          className="lg:col-span-5 glass-card p-6 space-y-4 border-2 border-[#FF6B5E]/30"
        >
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#FF6B5E] text-[#0B1B3A] flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
                Add Homework Task
              </h3>
              <p className="text-xs text-slate-600">Plan your daily study schedule cleanly.</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="hw-title" className="text-xs font-bold text-[#0B1B3A]">
              Task Title *
            </label>
            <input
              id="hw-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Solve Math Exercise 3.2 (Q1–Q5)"
              className="glass-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="hw-subject" className="text-xs font-bold text-[#0B1B3A]">
                Subject
              </label>
              <select
                id="hw-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="glass-input"
              >
                {availableSubjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hw-due" className="text-xs font-bold text-[#0B1B3A]">
                Due Date
              </label>
              <input
                id="hw-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="glass-input"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0B1B3A] block">Priority</label>
            <div className="grid grid-cols-3 gap-2">
              {(["LOW", "MEDIUM", "HIGH"] as HomeworkPriority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    priority === p
                      ? p === "HIGH"
                        ? "bg-rose-600 text-white border-rose-600"
                        : p === "MEDIUM"
                        ? "bg-[#FF6B5E] text-[#0B1B3A] border-[#FF6B5E]"
                        : "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="hw-notes" className="text-xs font-bold text-[#0B1B3A]">
              Notes (Optional)
            </label>
            <textarea
              id="hw-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Page numbers, chapter name, or reminders..."
              className="glass-input resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#0B1B3A] hover:bg-[#132B5E] text-white font-heading font-extrabold text-sm cursor-pointer shadow-md"
          >
            Add to Homework Planner
          </button>
        </form>

        {/* Planner List */}
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
              My Homework List ({visibleTasks.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by subject"
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0B1B3A]"
              >
                <option value="ALL">All Subjects</option>
                {availableSubjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {(["ALL", "PENDING", "DONE"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    filterStatus === st
                      ? "bg-[#FF6B5E] text-[#0B1B3A] border-[#FF6B5E]"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  {st === "ALL" ? "All" : st === "PENDING" ? "Pending" : "Done"}
                </button>
              ))}
            </div>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-2">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No homework tasks here yet.</p>
              <p className="text-xs text-slate-500">
                Use the form on the left to add your first Class 6 task!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTasks.map((task) => {
                const status = getHomeworkStatus(task, todayIso);
                const statusBadge =
                  status === "DONE"
                    ? "bg-emerald-100 text-emerald-800"
                    : status === "OVERDUE"
                    ? "bg-rose-100 text-rose-800"
                    : status === "DUE_TODAY"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-blue-100 text-blue-800";
                const statusLabel =
                  status === "DONE"
                    ? "Done"
                    : status === "OVERDUE"
                    ? "Overdue"
                    : status === "DUE_TODAY"
                    ? "Due Today"
                    : "Upcoming";

                return (
                  <div
                    key={task.id}
                    className={`p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                      task.completed
                        ? "bg-emerald-50/50 border-emerald-200 opacity-85"
                        : status === "OVERDUE"
                        ? "bg-rose-50/40 border-rose-200"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleDone(task.id)}
                      aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                      className="mt-0.5 cursor-pointer shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-400 hover:text-[#FF6B5E]" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-heading font-extrabold ${
                            task.completed ? "line-through text-slate-500" : "text-[#0B1B3A]"
                          }`}
                        >
                          {task.title}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadge}`}>
                          {statusLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          {task.priority}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="font-semibold">
                          {SUBJECT_ICONS[task.subject] || "📘"} {task.subject}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {status === "OVERDUE" ? (
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          Due: {task.dueDate}
                        </span>
                      </div>
                      {task.notes && <p className="text-xs text-slate-500">{task.notes}</p>}
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
