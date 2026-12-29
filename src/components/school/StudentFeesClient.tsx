"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitFeeReceiptAction } from "@/app/actions/school-fees";
import { getFeeStatusMeta } from "@/lib/school-fees";
import { PaymentAccountDetail } from "@/lib/manual-payments";
import { formatPrice } from "@/lib/utils";
import { SMWALogo } from "@/components/brand/SkillNovaLogo";
import { AlertCircle, CheckCircle2, Download, Loader2, Upload, Bell } from "lucide-react";

export interface StudentFeeItem {
  id: string;
  invoiceNumber: string;
  className: string;
  billingMonth: string;
  baseAmount: number;
  discountAmount: number;
  discountReason: string | null;
  netAmount: number;
  dueDateLabel: string;
  isOverdue: boolean;
  status: string;
  method: string | null;
  transactionId: string | null;
  hasReceipt: boolean;
  adminNote: string | null;
}

export function StudentFeesClient({
  invoices,
  accounts,
}: {
  invoices: StudentFeeItem[];
  accounts: PaymentAccountDetail[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const dueCount = invoices.filter((i) => i.status === "UNPAID" || i.status === "REJECTED").length;

  const handleUpload = (e: React.FormEvent<HTMLFormElement>, invoiceId: string) => {
    e.preventDefault();
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    fd.set("invoiceId", invoiceId);
    setBusyId(invoiceId);
    startTransition(async () => {
      const res = await submitFeeReceiptAction(fd);
      setBusyId(null);
      if (!res.success) {
        setMsg({ ok: false, text: res.error || "Failed to upload receipt." });
        return;
      }
      setMsg({ ok: true, text: "Receipt submitted! Awaiting admin verification." });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Due Reminder Banner */}
      {dueCount > 0 && (
        <div role="status" className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold flex items-center gap-2.5">
          <Bell className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            Reminder: You have {dueCount} unpaid monthly fee invoice{dueCount === 1 ? "" : "s"}. Pay via JazzCash, Easypaisa, or Bank Transfer and upload your receipt below.
          </span>
        </div>
      )}

      {/* Receiving Account Details */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {accounts.map((a) => (
          <div key={a.method} className="glass-card p-4 text-xs space-y-1">
            <div className="font-extrabold text-[#0B1B3A]">{a.title}</div>
            <div className="text-slate-600">{a.accountTitle}</div>
            <div className="font-mono font-bold text-[#FF6B5E]">{a.accountNumber}</div>
          </div>
        ))}
      </div>

      {msg && (
        <div role="status" className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
          msg.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700"
        }`}>
          {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Fee History */}
      {invoices.length === 0 ? (
        <div className="glass-card p-10 text-center text-xs text-slate-500">
          No monthly fee invoices have been issued yet.
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((inv) => {
            const meta = getFeeStatusMeta(inv.status);
            const canSubmit = inv.status === "UNPAID" || inv.status === "REJECTED";
            return (
              <div key={inv.id} className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70">
                  <SMWALogo size="sm" variant="dark" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Official Fee Receipt
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-500">{inv.invoiceNumber}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                    {inv.isOverdue && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        Overdue
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-black text-[#0B1B3A]">{formatPrice(inv.netAmount)}</div>
                </div>

                <div className="text-xs text-slate-600">
                  <strong>{inv.className}</strong> • Month: {inv.billingMonth} • Due: {inv.dueDateLabel}
                  {inv.discountAmount > 0 && (
                    <span className="text-emerald-700 font-semibold">
                      {" "}• Discount: -{formatPrice(inv.discountAmount)} {inv.discountReason ? `(${inv.discountReason})` : ""}
                    </span>
                  )}
                </div>

                {inv.adminNote && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <strong>Admin Note:</strong> {inv.adminNote}
                  </div>
                )}

                {inv.hasReceipt && (
                  <a href={`/api/school-fees/${inv.id}/receipt`} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1B3A] underline">
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Receipt {inv.transactionId ? `(TID: ${inv.transactionId})` : ""}</span>
                  </a>
                )}

                {canSubmit && (
                  <form onSubmit={(e) => handleUpload(e, inv.id)} className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                    <div>
                      <label className="glass-label mb-1">Method</label>
                      <select name="method" className="glass-input">
                        <option value="JAZZCASH">JazzCash</option>
                        <option value="EASYPAISA">Easypaisa</option>
                        <option value="BANK_TRANSFER">Bank Transfer</option>
                      </select>
                    </div>
                    <div>
                      <label className="glass-label mb-1">Transaction ID *</label>
                      <input name="transactionId" required placeholder="TID..." className="glass-input font-mono uppercase" />
                    </div>
                    <div>
                      <label className="glass-label mb-1">Receipt *</label>
                      <input name="receipt" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp" className="glass-input" />
                    </div>
                    <button type="submit" disabled={isPending && busyId === inv.id} className="btn-primary min-h-[40px]">
                      {isPending && busyId === inv.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      <span>Upload</span>
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
