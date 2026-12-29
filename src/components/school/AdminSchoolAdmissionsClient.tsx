"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reviewSchoolAdmissionAction } from "@/app/actions/school-admissions";
import { getAdmissionStatusMeta } from "@/lib/admissions";
import { CheckCircle2, XCircle, Download, Award, AlertCircle, Loader2 } from "lucide-react";

export interface AdminSchoolAdmissionItem {
  id: string;
  applicationCode: string;
  rollNumber: string | null;
  status: string;
  fullName: string;
  phone: string;
  city: string;
  age: number;
  idType: string;
  idNumber: string;
  medium: string;
  classType: string;
  className: string;
  groupName: string | null;
  boardName: string;
  previousResult: string;
  subjects: string[];
  isMinor: boolean;
  parentName: string | null;
  parentEmail: string | null;
  parentPhone: string | null;
  parentConsentGiven: boolean;
  hasResultDoc: boolean;
  adminNote: string | null;
  createdAtLabel: string;
}

export function AdminSchoolAdmissionsClient({
  admissions,
}: {
  admissions: AdminSchoolAdmissionItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleReview = (admissionId: string, decision: "APPROVED" | "REJECTED") => {
    setError(null);
    const note = (notes[admissionId] || "").trim();
    if (decision === "REJECTED" && note.length < 5) {
      setError("Please provide a rejection reason (at least 5 characters).");
      return;
    }
    const fd = new FormData();
    fd.set("admissionId", admissionId);
    fd.set("decision", decision);
    fd.set("adminNote", note);
    setBusyId(admissionId);
    startTransition(async () => {
      const res = await reviewSchoolAdmissionAction(fd);
      setBusyId(null);
      if (!res.success) {
        setError(res.error || "Unable to review application.");
        return;
      }
      router.refresh();
    });
  };

  if (admissions.length === 0) {
    return (
      <div className="glass-card p-12 text-center text-xs text-slate-500">
        No Class 1–12 school admissions submitted yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {admissions.map((a) => {
        const meta = getAdmissionStatusMeta(a.status);
        const isBusy = isPending && busyId === a.id;
        return (
          <div key={a.id} className="glass-card p-5 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-500">{a.applicationCode}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                    {meta.label}
                  </span>
                  {a.rollNumber && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#0B1B3A] text-white">
                      <Award className="w-3 h-3 text-[#FF6B5E]" />
                      <span>Roll #: {a.rollNumber}</span>
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-[#0B1B3A]">{a.fullName}</h3>
                <p className="text-xs text-slate-600">
                  {a.className} {a.groupName ? `— ${a.groupName}` : ""} • {a.boardName} • {a.medium} • {a.classType}
                </p>
                <p className="text-[11px] text-slate-500">
                  {a.idType}: <span className="font-mono">{a.idNumber}</span> • Previous Result: {a.previousResult} • Submitted {a.createdAtLabel}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <a href={`/api/school-admissions/${a.id}/documents/id`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B1B3A] text-white text-[11px] font-bold">
                  <Download className="w-3.5 h-3.5" />
                  <span>{a.idType}</span>
                </a>
                {a.hasResultDoc && (
                  <a href={`/api/school-admissions/${a.id}/documents/result`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-bold">
                    <Download className="w-3.5 h-3.5" />
                    <span>Result Card</span>
                  </a>
                )}
              </div>
            </div>

            {a.isMinor && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                <strong>Guardian:</strong> {a.parentName} • {a.parentEmail} • {a.parentPhone} • Consent:{" "}
                <strong className="text-emerald-700">{a.parentConsentGiven ? "Given" : "Missing"}</strong>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={notes[a.id] ?? a.adminNote ?? ""}
                onChange={(e) => setNotes((prev) => ({ ...prev, [a.id]: e.target.value }))}
                placeholder="Optional note or required rejection reason..."
                className="glass-input flex-1"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleReview(a.id, "APPROVED")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Approve &amp; Issue Roll #</span>
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleReview(a.id, "REJECTED")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
