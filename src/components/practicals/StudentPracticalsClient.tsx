"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  bookPracticalSeatAction,
  cancelPracticalSeatAction,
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
  CheckCircle2,
  AlertCircle,
  Loader2,
  XCircle,
} from "lucide-react";

export interface StudentPracticalSessionItem {
  id: string;
  courseTitle: string;
  instructorName: string;
  title: string;
  description: string | null;
  venue: string;
  scheduledAtIso: string;
  scheduledAtLabel: string;
  isPast: boolean;
  durationMins: number;
  seatLimit: number;
  bookedCount: number;
  status: string;
  myBookingStatus: string | null;
  myAttendanceStatus: string | null;
}

interface StudentPracticalsClientProps {
  sessions: StudentPracticalSessionItem[];
}

export function StudentPracticalsClient({
  sessions,
}: StudentPracticalsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleBook = (sessionId: string) => {
    setError(null);
    setSuccessMsg(null);
    setBusyId(sessionId);
    startTransition(async () => {
      const res = await bookPracticalSeatAction(sessionId);
      setBusyId(null);
      if (!res.success) {
        setError(res.error || "Unable to book seat.");
        return;
      }
      setSuccessMsg("Seat booked successfully! You will see your booking confirmed below.");
      router.refresh();
    });
  };

  const handleCancel = (sessionId: string) => {
    setError(null);
    setSuccessMsg(null);
    setBusyId(sessionId);
    startTransition(async () => {
      const res = await cancelPracticalSeatAction(sessionId);
      setBusyId(null);
      if (!res.success) {
        setError(res.error || "Unable to cancel booking.");
        return;
      }
      setSuccessMsg("Booking cancelled. Your seat has been released.");
      router.refresh();
    });
  };

  if (sessions.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 p-12 text-center">
        <Wrench className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-[#0B1B3D]">
          No Practical Sessions Available Yet
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Once your admission is approved and your trainer schedules an in-person lab session, you can book or cancel seats right here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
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

      {sessions.map((s) => {
        const seatsLeft = getSeatsRemaining(s.seatLimit, s.bookedCount);
        const meta = getPracticalSessionStatusMeta(s.status, seatsLeft);
        const isBooked = s.myBookingStatus === "BOOKED";
        const isPast = s.isPast;
        const isBusy = isPending && busyId === s.id;
        const attMeta = s.myAttendanceStatus
          ? getPracticalAttendanceMeta(s.myAttendanceStatus)
          : null;

        return (
          <div
            key={s.id}
            className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-xs p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                  {meta.label}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  <Users className="w-3 h-3" />
                  {seatsLeft} of {s.seatLimit} seats left
                </span>
                {isBooked && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Seat Booked</span>
                  </span>
                )}
                {attMeta && (
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${attMeta.badgeClass}`}>
                    Attendance: {attMeta.label}
                  </span>
                )}
              </div>
              <h3 className="text-base font-extrabold text-[#0B1B3D]">{s.title}</h3>
              <p className="text-xs text-slate-600">
                {s.courseTitle} • Instructor: <span className="font-semibold">{s.instructorName}</span>
              </p>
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
              {s.description && (
                <p className="text-xs text-slate-500 pt-1">{s.description}</p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isBooked ? (
                !isPast && s.status === "OPEN" ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleCancel(s.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span>Cancel Seat</span>
                  </button>
                ) : (
                  <span className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    Confirmed
                  </span>
                )
              ) : s.status !== "OPEN" || isPast ? (
                <span className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold">
                  {s.status === "CANCELLED" ? "Cancelled" : "Closed"}
                </span>
              ) : seatsLeft <= 0 ? (
                <span className="px-4 py-2.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
                  Full
                </span>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleBook(s.id)}
                  className="btn-primary"
                >
                  {isBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Book Seat</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
