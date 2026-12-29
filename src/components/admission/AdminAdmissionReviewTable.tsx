"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reviewAdmissionApplicationAction } from "@/app/actions/admissions";
import { getAdmissionStatusMeta } from "@/lib/admissions";
import { getLearningTypeMeta } from "@/lib/course-types";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Users,
  AlertCircle,
  Loader2,
  FileText,
} from "lucide-react";

export interface AdminAdmissionItem {
  id: string;
  applicationCode: string;
  status: string;
  learningType: string;
  fullName: string;
  phone: string;
  idType: string;
  idNumber: string;
  city: string;
  educationLevel: string;
  motivation: string | null;
  age: number;
  isMinor: boolean;
  parentName: string | null;
  parentEmail: string | null;
  parentPhone: string | null;
  parentRelationship: string | null;
  parentConsentGiven: boolean;
  hasAcademicDoc: boolean;
  adminNote: string | null;
  createdAtLabel: string;
  reviewedAtLabel: string | null;
  courseTitle: string;
  courseSlug: string;
  userEmail: string;
}

interface AdminAdmissionReviewTableProps {
  applications: AdminAdmissionItem[];
}

export function AdminAdmissionReviewTable({
  applications,
}: AdminAdmissionReviewTableProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = applications.filter((a) =>
    filter === "ALL" ? true : a.status === filter
  );

  const counts = {
    ALL: applications.length,
    PENDING: applications.filter((a) => a.status === "PENDING").length,
    APPROVED: applications.filter((a) => a.status === "APPROVED").length,
    REJECTED: applications.filter((a) => a.status === "REJECTED").length,
  };

  const handleDecision = (
    applicationId: string,
    decision: "APPROVED" | "REJECTED"
  ) => {
    setError(null);
    const note = (notes[applicationId] || "").trim();

    if (decision === "REJECTED" && note.length < 5) {
      setError("Please enter a rejection reason (at least 5 characters) in the note box before rejecting.");
      return;
    }

    const formData = new FormData();
    formData.set("applicationId", applicationId);
    formData.set("decision", decision);
    formData.set("adminNote", note);

    setActiveId(applicationId);
    startTransition(async () => {
      const result = await reviewAdmissionApplicationAction(formData);
      setActiveId(null);
      if (!result.success) {
        setError(result.error || "Unable to update application.");
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 bg-white/80 backdrop-blur-md p-2.5 rounded-2xl border border-white/90 shadow-xs">
        {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((key) => {
          const isActive = filter === key;
          const label =
            key === "ALL"
              ? "All"
              : key === "PENDING"
              ? "Pending"
              : key === "APPROVED"
              ? "Approved"
              : "Rejected";
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                isActive
                  ? "bg-[#0B1B3A] text-white border-[#0B1B3A] shadow-xs"
                  : "bg-white/90 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {label} ({counts[key]})
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 p-12 text-center">
          <FileText className="w-9 h-9 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#0B1B3A]">
            No Applications in This Queue
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Switch filter tabs to view other admission records.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const statusMeta = getAdmissionStatusMeta(app.status);
            const typeMeta = getLearningTypeMeta(app.learningType);
            const StatusIcon =
              app.status === "APPROVED"
                ? CheckCircle2
                : app.status === "REJECTED"
                ? XCircle
                : Clock;
            const isBusy = isPending && activeId === app.id;

            return (
              <div
                key={app.id}
                className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-xs p-5 sm:p-6 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-500">
                        {app.applicationCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${typeMeta.badgeClass}`}
                      >
                        {typeMeta.shortLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.badgeClass}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusMeta.label}</span>
                      </span>
                      {app.isMinor && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          <Users className="w-3 h-3" />
                          <span>Under 18 • Guardian Verified</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-[#0B1B3A]">
                      {app.fullName}{" "}
                      <span className="text-xs font-medium text-slate-500">
                        ({app.userEmail})
                      </span>
                    </h3>
                    <p className="text-xs text-slate-600">
                      Program: <span className="font-bold text-[#0B1B3A]">{app.courseTitle}</span> • Submitted {app.createdAtLabel}
                    </p>
                  </div>

                  {/* Private Document Links */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`/api/admissions/${app.id}/documents/id`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B1B3A] hover:bg-[#132752] text-white text-[11px] font-bold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{app.idType === "B_FORM" ? "B-Form" : "CNIC"}</span>
                    </a>
                    {app.hasAcademicDoc && (
                      <a
                        href={`/api/admissions/${app.id}/documents/academic`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Academic Doc</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      {app.idType === "B_FORM" ? "B-Form" : "CNIC"}
                    </div>
                    <div className="font-mono font-bold text-[#0B1B3A] mt-0.5">
                      {app.idNumber}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Phone / City
                    </div>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {app.phone} • {app.city}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Age
                    </div>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {app.age} years
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Education
                    </div>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {app.educationLevel}
                    </div>
                  </div>
                </div>

                {app.isMinor && (
                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950">
                    <span className="font-bold">Guardian ({app.parentRelationship || "Guardian"}): </span>
                    {app.parentName} • {app.parentEmail} • {app.parentPhone} •{" "}
                    <span className="font-bold text-emerald-700">
                      {app.parentConsentGiven ? "Consent Given" : "Pending"}
                    </span>
                  </div>
                )}

                {app.motivation && (
                  <p className="text-xs text-slate-600 italic bg-white/70 border border-slate-100 rounded-xl p-3">
                    &ldquo;{app.motivation}&rdquo;
                  </p>
                )}

                {/* Review Controls */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="text"
                    value={notes[app.id] ?? app.adminNote ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [app.id]: e.target.value }))
                    }
                    placeholder="Optional approval note or required rejection reason..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDecision(app.id, "APPROVED")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDecision(app.id, "REJECTED")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>Reject</span>
                    </button>
                  </div>
                </div>

                {app.reviewedAtLabel && (
                  <div className="text-[10px] text-slate-400">
                    Last reviewed on {app.reviewedAtLabel}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
