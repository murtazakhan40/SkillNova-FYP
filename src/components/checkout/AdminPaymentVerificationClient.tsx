"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reviewManualPaymentAction } from "@/app/actions/manual-payments";
import {
  getManualPaymentMethodLabel,
  getManualPaymentStatusMeta,
} from "@/lib/manual-payments";
import { formatPrice } from "@/lib/utils";
import {
  CheckCircle2,
  XCircle,
  Download,
  AlertCircle,
  Loader2,
  CreditCard,
} from "lucide-react";

export interface AdminPaymentItem {
  id: string;
  orderNumber: string;
  method: string;
  transactionId: string;
  senderName: string;
  senderAccount: string | null;
  amount: number;
  status: string;
  adminNote: string | null;
  createdAtLabel: string;
  reviewedAtLabel: string | null;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
}

interface AdminPaymentVerificationClientProps {
  payments: AdminPaymentItem[];
}

export function AdminPaymentVerificationClient({
  payments,
}: AdminPaymentVerificationClientProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "VERIFIED" | "REJECTED">("ALL");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = payments.filter((p) => (filter === "ALL" ? true : p.status === filter));
  const counts = {
    ALL: payments.length,
    PENDING: payments.filter((p) => p.status === "PENDING").length,
    VERIFIED: payments.filter((p) => p.status === "VERIFIED").length,
    REJECTED: payments.filter((p) => p.status === "REJECTED").length,
  };

  const handleReview = (submissionId: string, decision: "VERIFIED" | "REJECTED") => {
    setError(null);
    const note = (notes[submissionId] || "").trim();
    if (decision === "REJECTED" && note.length < 5) {
      setError("Please enter a rejection reason (at least 5 characters) before rejecting.");
      return;
    }

    const fd = new FormData();
    fd.set("submissionId", submissionId);
    fd.set("decision", decision);
    fd.set("adminNote", note);

    setBusyId(submissionId);
    startTransition(async () => {
      const res = await reviewManualPaymentAction(fd);
      setBusyId(null);
      if (!res.success) {
        setError(res.error || "Unable to review payment.");
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 bg-white/80 backdrop-blur-md p-2.5 rounded-2xl border border-white/90 shadow-xs">
        {(["ALL", "PENDING", "VERIFIED", "REJECTED"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              filter === key
                ? "bg-[#0B1B3A] text-white border-[#0B1B3A]"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
            }`}
          >
            {key === "ALL" ? "All" : key.charAt(0) + key.slice(1).toLowerCase()} ({counts[key]})
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 p-12 text-center">
          <CreditCard className="w-9 h-9 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#0B1B3A]">
            No Payment Receipts in This Queue
          </h3>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => {
            const sMeta = getManualPaymentStatusMeta(p.status);
            const isBusy = isPending && busyId === p.id;
            return (
              <div
                key={p.id}
                className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-xs p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {getManualPaymentMethodLabel(p.method)}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${sMeta.badgeClass}`}>
                        {sMeta.label}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-slate-500">
                        TID: {p.transactionId}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#0B1B3A]">
                      {p.studentName}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        ({p.studentEmail})
                      </span>
                    </h3>
                    <p className="text-xs text-slate-600">
                      Course: <span className="font-bold text-[#0B1B3A]">{p.courseTitle}</span> •{" "}
                      <span className="font-bold text-[#FF6B5E]">{formatPrice(p.amount)}</span> • Order {p.orderNumber}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Sender: {p.senderName}
                      {p.senderAccount ? ` (${p.senderAccount})` : ""} • Submitted {p.createdAtLabel}
                    </p>
                  </div>

                  <a
                    href={`/api/payments/${p.id}/receipt`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1B3A] hover:bg-[#132752] text-white text-xs font-bold shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>View Receipt</span>
                  </a>
                </div>

                {p.status !== "VERIFIED" && (
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
                    <input
                      type="text"
                      value={notes[p.id] ?? p.adminNote ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder="Optional note or required rejection reason..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReview(p.id, "VERIFIED")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>Verify &amp; Unlock</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReview(p.id, "REJECTED")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                )}

                {p.reviewedAtLabel && (
                  <div className="text-[10px] text-slate-400">
                    Reviewed on {p.reviewedAtLabel}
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
