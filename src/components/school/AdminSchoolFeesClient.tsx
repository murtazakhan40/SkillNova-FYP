"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  generateFeeInvoiceAction,
  reviewFeeInvoiceAction,
  saveClassFeeStructureAction,
} from "@/app/actions/school-fees";
import { getFeeStatusMeta } from "@/lib/school-fees";
import { formatPrice } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Download, XCircle } from "lucide-react";

interface ClassOpt { id: string; name: string }
interface StructureItem { classId: string; className: string; monthlyFee: number; dueDayOfMonth: number }
interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  studentName: string;
  studentEmail: string;
  className: string;
  billingMonth: string;
  baseAmount: number;
  discountAmount: number;
  netAmount: number;
  status: string;
  transactionId: string | null;
  hasReceipt: boolean;
}

export function AdminSchoolFeesClient({
  classes,
  structures,
  invoices,
}: {
  classes: ClassOpt[];
  structures: StructureItem[];
  invoices: InvoiceItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");

  const submitForm = (
    e: React.FormEvent<HTMLFormElement>,
    fn: (fd: FormData) => Promise<{ success: boolean; error?: string }>,
    okText: string
  ) => {
    e.preventDefault();
    setMsg(null);
    const f = e.currentTarget;
    startTransition(async () => {
      const res = await fn(new FormData(f));
      if (!res.success) {
        setMsg({ ok: false, text: res.error || "Action failed." });
        return;
      }
      setMsg({ ok: true, text: okText });
      f.reset();
      router.refresh();
    });
  };

  const handleReview = (id: string, decision: "PAID" | "REJECTED") => {
    setMsg(null);
    startTransition(async () => {
      const res = await reviewFeeInvoiceAction(id, decision);
      if (!res.success) {
        setMsg({ ok: false, text: res.error || "Failed." });
        return;
      }
      setMsg({ ok: true, text: `Invoice marked ${decision}.` });
      router.refresh();
    });
  };

  const activeClassName = classes.find((c) => c.id === selectedClassId)?.name || "";

  return (
    <div className="space-y-6">
      {msg && (
        <div role="status" className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
          msg.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-700"
        }`}>
          {msg.ok ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Set Monthly Fee by Class */}
      <form
        onSubmit={(e) => {
          const fd = new FormData(e.currentTarget);
          fd.set("className", activeClassName);
          e.preventDefault();
          setMsg(null);
          startTransition(async () => {
            const res = await saveClassFeeStructureAction(fd);
            setMsg(res.success ? { ok: true, text: "Class fee saved." } : { ok: false, text: res.error || "Failed." });
            router.refresh();
          });
        }}
        className="glass-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="glass-label mb-1">Class</label>
          <select name="classId" value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} className="glass-input">
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="glass-label mb-1">Monthly Fee (PKR)</label>
          <input name="monthlyFee" type="number" min={0} required placeholder="2500" className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1">Due Day (1–28)</label>
          <input name="dueDayOfMonth" type="number" min={1} max={28} defaultValue={10} className="glass-input" />
        </div>
        <button type="submit" disabled={isPending} className="btn-primary min-h-[40px]">Save Fee Structure</button>
      </form>

      {structures.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {structures.map((s) => (
            <div key={s.classId} className="glass-card px-3.5 py-2 text-xs">
              <strong className="text-[#0B1B3A]">{s.className}:</strong> {formatPrice(s.monthlyFee)}/mo (Due {s.dueDayOfMonth}th)
            </div>
          ))}
        </div>
      )}

      {/* Generate Student Invoice with Discount */}
      <form onSubmit={(e) => submitForm(e, generateFeeInvoiceAction, "Invoice generated & student notified.")} className="glass-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="glass-label mb-1">Student Email *</label>
          <input name="studentEmail" type="email" required className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1">Student Name *</label>
          <input name="studentName" required className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1">Class *</label>
          <input name="className" required placeholder="Class 9" className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1">Month (YYYY-MM) *</label>
          <input name="billingMonth" required placeholder="2026-12" className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1">Base Fee (PKR) *</label>
          <input name="baseAmount" type="number" min={1} required className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1">Discount (PKR)</label>
          <input name="discountAmount" type="number" min={0} defaultValue={0} className="glass-input" />
        </div>
        <div>
          <label className="glass-label mb-1">Due Date *</label>
          <input name="dueDate" type="date" required className="glass-input" />
        </div>
        <button type="submit" disabled={isPending} className="btn-secondary min-h-[40px]">Issue Invoice</button>
      </form>

      {/* Invoices Queue */}
      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Invoice / Student</th>
              <th className="py-3 px-4">Month / Class</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Status / TID</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((i) => (
              <tr key={i.id}>
                <td className="py-3 px-4">
                  <div className="font-bold text-[#0B1B3A]">{i.studentName}</div>
                  <div className="text-[10px] font-mono text-slate-400">{i.invoiceNumber}</div>
                </td>
                <td className="py-3 px-4">{i.billingMonth} • {i.className}</td>
                <td className="py-3 px-4 font-bold">{formatPrice(i.netAmount)}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getFeeStatusMeta(i.status).badgeClass}`}>
                    {getFeeStatusMeta(i.status).label}
                  </span>
                  {i.transactionId && <div className="text-[10px] font-mono text-slate-500 mt-0.5">{i.transactionId}</div>}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {i.hasReceipt && (
                      <a href={`/api/school-fees/${i.id}/receipt`} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200" aria-label="Download receipt">
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {i.status !== "PAID" && (
                      <>
                        <button type="button" onClick={() => handleReview(i.id, "PAID")} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold cursor-pointer">
                          Verify
                        </button>
                        <button type="button" onClick={() => handleReview(i.id, "REJECTED")} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer" aria-label="Reject">
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
