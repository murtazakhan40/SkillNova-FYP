"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createLiveClassAction,
  deleteLiveClassAction,
  markStudentAttendanceAction,
  updateLiveClassStatusAction,
} from "@/app/actions/live-classes";
import {
  getAttendanceBadgeMeta,
  getPlatformMeta,
  getSessionStatusMeta,
} from "@/lib/live-classes";
import {
  Video,
  Calendar,
  Clock,
  Plus,
  Trash2,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Radio,
} from "lucide-react";

export interface TrainerCourseOption {
  id: string;
  title: string;
  learningType: string;
}

export interface AttendanceRosterItem {
  userId: string;
  name: string;
  email: string;
  status: string | null;
  joinedAtLabel: string | null;
}

export interface TrainerLiveSessionItem {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description: string | null;
  platform: string;
  meetingUrl: string;
  scheduledAtIso: string;
  scheduledAtLabel: string;
  durationMins: number;
  status: string;
  attendanceCount: number;
  enrolledCount: number;
  roster: AttendanceRosterItem[];
}

interface TrainerLiveClassesClientProps {
  courses: TrainerCourseOption[];
  sessions: TrainerLiveSessionItem[];
}

export function TrainerLiveClassesClient({
  courses,
  sessions,
}: TrainerLiveClassesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createLiveClassAction(formData);
      if (!res.success) {
        setError(res.error || "Unable to schedule live class.");
        return;
      }
      setSuccessMsg("Live class scheduled! Approved/enrolled students have been notified.");
      form.reset();
      router.refresh();
    });
  };

  const handleStatus = (
    sessionId: string,
    status: "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED"
  ) => {
    setError(null);
    startTransition(async () => {
      const res = await updateLiveClassStatusAction(sessionId, status);
      if (!res.success) setError(res.error || "Failed to update status.");
      router.refresh();
    });
  };

  const handleDelete = (sessionId: string) => {
    setError(null);
    startTransition(async () => {
      const res = await deleteLiveClassAction(sessionId);
      if (!res.success) setError(res.error || "Failed to delete session.");
      router.refresh();
    });
  };

  const handleMarkAttendance = (
    sessionId: string,
    userId: string,
    status: "PRESENT" | "LATE" | "ABSENT"
  ) => {
    setError(null);
    const fd = new FormData();
    fd.set("sessionId", sessionId);
    fd.set("userId", userId);
    fd.set("status", status);
    startTransition(async () => {
      const res = await markStudentAttendanceAction(fd);
      if (!res.success) setError(res.error || "Unable to mark attendance.");
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      {/* Schedule New Class Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/70 pb-4">
          <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-[#FF6B5E] flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
              Schedule Live Class
            </h2>
            <p className="text-xs text-slate-500">
              Add a date, time, and Zoom or Google Meet link. Enrolled students get an instant reminder notification.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {courses.length === 0 ? (
          <p className="text-xs text-slate-500">
            You do not have any courses assigned yet. Create a course first to schedule live classes.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="lc-courseId" className="text-xs font-bold text-[#0B1B3A]">
                  Course *
                </label>
                <select
                  id="lc-courseId"
                  name="courseId"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.learningType}] {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="lc-title" className="text-xs font-bold text-[#0B1B3A]">
                  Class Title *
                </label>
                <input
                  id="lc-title"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Week 3: Server Actions & Prisma Migrations Q&A"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lc-platform" className="text-xs font-bold text-[#0B1B3A]">
                  Platform *
                </label>
                <select
                  id="lc-platform"
                  name="platform"
                  defaultValue="ZOOM"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                >
                  <option value="ZOOM">Zoom</option>
                  <option value="GOOGLE_MEET">Google Meet</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lc-duration" className="text-xs font-bold text-[#0B1B3A]">
                  Duration (minutes) *
                </label>
                <input
                  id="lc-duration"
                  name="durationMins"
                  type="number"
                  min={15}
                  max={360}
                  defaultValue={60}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="lc-url" className="text-xs font-bold text-[#0B1B3A]">
                  Meeting Link (HTTPS Zoom or Google Meet URL) *
                </label>
                <input
                  id="lc-url"
                  name="meetingUrl"
                  type="url"
                  required
                  placeholder="https://zoom.us/j/... or https://meet.google.com/abc-defg-hij"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lc-date" className="text-xs font-bold text-[#0B1B3A]">
                  Date *
                </label>
                <input
                  id="lc-date"
                  name="date"
                  type="date"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lc-time" className="text-xs font-bold text-[#0B1B3A]">
                  Start Time *
                </label>
                <input
                  id="lc-time"
                  name="time"
                  type="time"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="lc-desc" className="text-xs font-bold text-[#0B1B3A]">
                  Session Notes / Agenda (Optional)
                </label>
                <textarea
                  id="lc-desc"
                  name="description"
                  rows={2}
                  maxLength={600}
                  placeholder="Topics covered or prep materials..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="btn-primary"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Scheduling...</span>
                  </>
                ) : (
                  <>
                    <Video className="w-4 h-4" />
                    <span>Schedule &amp; Notify Students</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </form>

      {/* Scheduled Sessions & Attendance Roster */}
      <section className="space-y-4">
        <h2 className="text-lg font-heading font-extrabold text-[#0B1B3A]">
          Scheduled Live Classes ({sessions.length})
        </h2>

        {sessions.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 p-10 text-center">
            <Video className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#0B1B3A]">
              No Live Classes Scheduled Yet
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Use the form above to add your first Zoom or Google Meet session.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((s) => {
              const pMeta = getPlatformMeta(s.platform);
              const sMeta = getSessionStatusMeta(s.status);
              const isExpanded = expandedId === s.id;

              return (
                <div
                  key={s.id}
                  className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-xs p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${pMeta.badgeClass}`}>
                          {pMeta.label}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sMeta.badgeClass}`}>
                          {sMeta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {s.attendanceCount}/{s.enrolledCount} attended
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#0B1B3A]">
                        {s.title}
                      </h3>
                      <p className="text-xs text-slate-600 font-medium">
                        {s.courseTitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#FF6B5E]" />
                          {s.scheduledAtLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {s.durationMins} mins
                        </span>
                      </div>
                      {s.description && (
                        <p className="text-xs text-slate-500 pt-1">{s.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={s.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1B3A] hover:bg-[#132752] text-white text-[11px] font-bold transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Link</span>
                      </a>
                      {s.status === "SCHEDULED" && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleStatus(s.id, "LIVE")}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          <Radio className="w-3.5 h-3.5" />
                          <span>Go Live</span>
                        </button>
                      )}
                      {(s.status === "SCHEDULED" || s.status === "LIVE") && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleStatus(s.id, "COMPLETED")}
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : s.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Attendance</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(s.id)}
                        aria-label="Delete session"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Attendance Roster */}
                  {isExpanded && (
                    <div className="pt-4 border-t border-slate-100 space-y-2.5">
                      <h4 className="text-xs font-extrabold text-[#0B1B3A]">
                        Enrolled Student Attendance ({s.roster.length})
                      </h4>
                      {s.roster.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No enrolled/approved students in this course yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {s.roster.map((student) => {
                            const badge = student.status
                              ? getAttendanceBadgeMeta(student.status)
                              : null;
                            return (
                              <div
                                key={student.userId}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50/90 border border-slate-200/70"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#0B1B3A]">
                                    {student.name}{" "}
                                    <span className="font-normal text-slate-500">
                                      ({student.email})
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-2">
                                    {badge ? (
                                      <span className={`px-2 py-0.5 rounded-full font-bold border ${badge.badgeClass}`}>
                                        {badge.label}
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">Not marked yet</span>
                                    )}
                                    {student.joinedAtLabel && (
                                      <span>Joined {student.joinedAtLabel}</span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {(["PRESENT", "LATE", "ABSENT"] as const).map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      disabled={isPending}
                                      onClick={() => handleMarkAttendance(s.id, student.userId, st)}
                                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors ${
                                        student.status === st
                                          ? getAttendanceBadgeMeta(st).badgeClass
                                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                                      }`}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
