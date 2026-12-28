"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createPracticalSessionAction,
  markPracticalAttendanceAction,
  updatePracticalSessionStatusAction,
} from "@/app/actions/practical-sessions";
import {
  getPracticalAttendanceMeta,
  getPracticalSessionStatusMeta,
  getSeatsRemaining,
} from "@/lib/practical-sessions";
import {
  Wrench,
  MapPin,
  Calendar,
  Clock,
  Users,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export interface PracticalCourseOption {
  id: string;
  title: string;
  learningType: string;
}

export interface PracticalRosterItem {
  bookingId: string;
  userId: string;
  name: string;
  email: string;
  attendanceStatus: string | null;
}

export interface TrainerPracticalSessionItem {
  id: string;
  courseTitle: string;
  title: string;
  description: string | null;
  venue: string;
  scheduledAtLabel: string;
  durationMins: number;
  seatLimit: number;
  bookedCount: number;
  status: string;
  roster: PracticalRosterItem[];
}

interface TrainerPracticalsClientProps {
  courses: PracticalCourseOption[];
  sessions: TrainerPracticalSessionItem[];
}

export function TrainerPracticalsClient({
  courses,
  sessions,
}: TrainerPracticalsClientProps) {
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
    const fd = new FormData(form);

    startTransition(async () => {
      const res = await createPracticalSessionAction(fd);
      if (!res.success) {
        setError(res.error || "Unable to create practical session.");
        return;
      }
      setSuccessMsg("Practical session created! Enrolled students have been notified.");
      form.reset();
      router.refresh();
    });
  };

  const handleStatus = (sessionId: string, status: "OPEN" | "COMPLETED" | "CANCELLED") => {
    setError(null);
    startTransition(async () => {
      const res = await updatePracticalSessionStatusAction(sessionId, status);
      if (!res.success) setError(res.error || "Failed to update status.");
      router.refresh();
    });
  };

  const handleAttendance = (
    bookingId: string,
    attendanceStatus: "PRESENT" | "LATE" | "ABSENT"
  ) => {
    setError(null);
    const fd = new FormData();
    fd.set("bookingId", bookingId);
    fd.set("attendanceStatus", attendanceStatus);
    startTransition(async () => {
      const res = await markPracticalAttendanceAction(fd);
      if (!res.success) setError(res.error || "Unable to mark attendance.");
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      {/* Create Practical Session Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-sm p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/70 pb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-heading font-extrabold text-[#0B1B3D]">
              Create Practical Session
            </h2>
            <p className="text-xs text-slate-500">
              Set the venue, date, time, and strict seat limit. Overbooking is prevented automatically at the database level.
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
            No courses assigned yet. Create a course first to schedule practical lab sessions.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="ps-courseId" className="text-xs font-bold text-[#0B1B3D]">
                  Course *
                </label>
                <select
                  id="ps-courseId"
                  name="courseId"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B1B3D] focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.learningType}] {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="ps-title" className="text-xs font-bold text-[#0B1B3D]">
                  Session Title *
                </label>
                <input
                  id="ps-title"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Lab 2: Firewall Configuration & Packet Inspection"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="ps-venue" className="text-xs font-bold text-[#0B1B3D]">
                  Venue / Lab Room *
                </label>
                <input
                  id="ps-venue"
                  name="venue"
                  type="text"
                  required
                  placeholder="e.g. CS Block B, Networking Lab 204"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ps-date" className="text-xs font-bold text-[#0B1B3D]">
                  Date *
                </label>
                <input
                  id="ps-date"
                  name="date"
                  type="date"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ps-time" className="text-xs font-bold text-[#0B1B3D]">
                  Start Time *
                </label>
                <input
                  id="ps-time"
                  name="time"
                  type="time"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ps-duration" className="text-xs font-bold text-[#0B1B3D]">
                  Duration (minutes) *
                </label>
                <input
                  id="ps-duration"
                  name="durationMins"
                  type="number"
                  min={30}
                  max={480}
                  defaultValue={120}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ps-seats" className="text-xs font-bold text-[#0B1B3D]">
                  Seat Limit *
                </label>
                <input
                  id="ps-seats"
                  name="seatLimit"
                  type="number"
                  min={1}
                  max={500}
                  defaultValue={25}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="ps-desc" className="text-xs font-bold text-[#0B1B3D]">
                  Lab Instructions / Prep Notes (Optional)
                </label>
                <textarea
                  id="ps-desc"
                  name="description"
                  rows={2}
                  maxLength={600}
                  placeholder="Bring laptop, charger, or required software..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]"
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
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Wrench className="w-4 h-4" />
                    <span>Create Practical Session</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </form>

      {/* Existing Sessions */}
      <section className="space-y-4">
        <h2 className="text-lg font-heading font-extrabold text-[#0B1B3D]">
          Practical Sessions ({sessions.length})
        </h2>

        {sessions.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 p-10 text-center">
            <Wrench className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#0B1B3D]">
              No Practical Sessions Yet
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Create your first in-person lab session above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((s) => {
              const seatsLeft = getSeatsRemaining(s.seatLimit, s.bookedCount);
              const meta = getPracticalSessionStatusMeta(s.status, seatsLeft);
              const isExpanded = expandedId === s.id;

              return (
                <div
                  key={s.id}
                  className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-xs p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          <Users className="w-3 h-3" />
                          {s.bookedCount}/{s.seatLimit} booked ({seatsLeft} left)
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#0B1B3D]">
                        {s.title}
                      </h3>
                      <p className="text-xs text-slate-600 font-medium">{s.courseTitle}</p>
                      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                          {s.venue}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#FF6B00]" />
                          {s.scheduledAtLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {s.durationMins} mins
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : s.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#0B1B3D] hover:bg-[#132752] text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Roster &amp; Attendance ({s.roster.length})</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                      {s.status === "OPEN" && (
                        <>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleStatus(s.id, "COMPLETED")}
                            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleStatus(s.id, "CANCELLED")}
                            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-4 border-t border-slate-100 space-y-2.5">
                      <h4 className="text-xs font-extrabold text-[#0B1B3D]">
                        Booked Students ({s.roster.length})
                      </h4>
                      {s.roster.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No students have booked a seat yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {s.roster.map((item) => {
                            const attMeta = item.attendanceStatus
                              ? getPracticalAttendanceMeta(item.attendanceStatus)
                              : null;
                            return (
                              <div
                                key={item.bookingId}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50/90 border border-slate-200/70"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#0B1B3D]">
                                    {item.name}{" "}
                                    <span className="font-normal text-slate-500">
                                      ({item.email})
                                    </span>
                                  </div>
                                  <div className="text-[10px] mt-0.5">
                                    {attMeta ? (
                                      <span className={`px-2 py-0.5 rounded-full font-bold border ${attMeta.badgeClass}`}>
                                        {attMeta.label}
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">Attendance not marked</span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {(["PRESENT", "LATE", "ABSENT"] as const).map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      disabled={isPending}
                                      onClick={() => handleAttendance(item.bookingId, st)}
                                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors ${
                                        item.attendanceStatus === st
                                          ? getPracticalAttendanceMeta(st).badgeClass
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
