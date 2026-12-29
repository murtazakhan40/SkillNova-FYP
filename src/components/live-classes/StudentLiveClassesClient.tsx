"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { joinLiveClassAction } from "@/app/actions/live-classes";
import {
  formatTimeUntil,
  getAttendanceBadgeMeta,
  getPlatformMeta,
  getSessionStatusMeta,
  isJoinWindowOpen,
  isUpcomingReminder,
} from "@/lib/live-classes";
import {
  Video,
  Calendar,
  Clock,
  Bell,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

export interface StudentLiveSessionItem {
  id: string;
  courseTitle: string;
  instructorName: string;
  title: string;
  description: string | null;
  platform: string;
  scheduledAtIso: string;
  scheduledAtLabel: string;
  durationMins: number;
  status: string;
  myAttendanceStatus: string | null;
  myJoinedAtLabel: string | null;
}

interface StudentLiveClassesClientProps {
  sessions: StudentLiveSessionItem[];
}

export function StudentLiveClassesClient({
  sessions,
}: StudentLiveClassesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const now = new Date();
  const reminders = sessions.filter((s) =>
    isUpcomingReminder(new Date(s.scheduledAtIso), s.status, now, 24)
  );

  const handleJoin = (sessionId: string) => {
    setError(null);
    setBusyId(sessionId);
    startTransition(async () => {
      const res = await joinLiveClassAction(sessionId);
      setBusyId(null);
      if (!res.success || !res.meetingUrl) {
        setError(res.error || "Unable to join this live class right now.");
        return;
      }
      window.open(res.meetingUrl, "_blank", "noopener,noreferrer");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* In-Site Upcoming Reminder Banner */}
      {reminders.length > 0 && (
        <div className="rounded-3xl bg-gradient-to-r from-[#0B1B3A] to-[#1B376F] text-white p-5 sm:p-6 shadow-lg border border-white/15 space-y-3">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
            <Bell className="w-4 h-4" />
            <span>Upcoming Class Reminder{reminders.length > 1 ? "s" : ""}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reminders.map((r) => {
              const dt = new Date(r.scheduledAtIso);
              const canJoin = isJoinWindowOpen(dt, r.durationMins, r.status, now);
              return (
                <div
                  key={r.id}
                  className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {r.title}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      {formatTimeUntil(dt, now)} • {getPlatformMeta(r.platform).label}
                    </div>
                  </div>
                  {canJoin && (
                    <button
                      type="button"
                      disabled={isPending && busyId === r.id}
                      onClick={() => handleJoin(r.id)}
                      className="px-3.5 py-2 rounded-xl bg-[#FF6B5E] hover:bg-[#0F766E] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                    >
                      Join Now
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Timetable */}
      {sessions.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 p-12 text-center">
          <Video className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#0B1B3A]">
            No Live Classes Scheduled Yet
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Once your admission is approved and your trainer schedules a Zoom or Google Meet session, your timetable and Join buttons will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const dt = new Date(s.scheduledAtIso);
            const pMeta = getPlatformMeta(s.platform);
            const sMeta = getSessionStatusMeta(s.status);
            const attMeta = s.myAttendanceStatus
              ? getAttendanceBadgeMeta(s.myAttendanceStatus)
              : null;
            const canJoin = isJoinWindowOpen(dt, s.durationMins, s.status, now);
            const isBusy = isPending && busyId === s.id;

            return (
              <div
                key={s.id}
                className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-xs p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${pMeta.badgeClass}`}>
                      {pMeta.label}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sMeta.badgeClass}`}>
                      {sMeta.label}
                    </span>
                    {attMeta && (
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${attMeta.badgeClass}`}>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Attendance: {attMeta.label}</span>
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-[#0B1B3A]">
                    {s.title}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {s.courseTitle} • Instructor: <span className="font-semibold">{s.instructorName}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#FF6B5E]" />
                      {s.scheduledAtLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {s.durationMins} mins • {formatTimeUntil(dt, now)}
                    </span>
                  </div>
                  {s.description && (
                    <p className="text-xs text-slate-500 pt-1">{s.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {s.status === "CANCELLED" ? (
                    <span className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold">
                      Cancelled
                    </span>
                  ) : s.status === "COMPLETED" ? (
                    <span className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold">
                      Session Ended
                    </span>
                  ) : canJoin ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleJoin(s.id)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6B5E] to-[#0F766E] text-white text-xs font-bold shadow-lg shadow-orange-500/25 hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ExternalLink className="w-4 h-4" />
                      )}
                      <span>Join {pMeta.label}</span>
                    </button>
                  ) : (
                    <span className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold">
                      Opens 15 min before start
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
