"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { submitManualPaymentAction } from "@/app/actions/manual-payments";
import {
  ManualPaymentMethod,
  PaymentAccountDetail,
  getManualPaymentMethodLabel,
  getManualPaymentStatusMeta,
} from "@/lib/manual-payments";
import { formatPrice } from "@/lib/utils";
import {
  ShieldCheck,
  Lock,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Copy,
  Check,
  Loader2,
  Download,
  Smartphone,
  Building2,
  ArrowLeft,
} from "lucide-react";

export interface LatestManualPaymentInfo {
  id: string;
  method: string;
  transactionId: string;
  senderName: string;
  status: string;
  adminNote: string | null;
  createdAtLabel: string;
}

interface CheckoutClientProps {
  course: {
    id: string;
    title: string;
    slug: string;
    price: number;
    category: { name: string };
    instructor: { name: string };
    thumbnail: string | null;
  };
  order: {
    id: string;
    orderNumber: string;
    amount: number;
    currency: string;
  };
  user: {
    name: string;
    email: string;
  };
  accounts: PaymentAccountDetail[];
  latestSubmission: LatestManualPaymentInfo | null;
}

export function CheckoutClient({
  course,
  order,
  user,
  accounts,
  latestSubmission,
}: CheckoutClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedMethod, setSelectedMethod] = useState<ManualPaymentMethod>("JAZZCASH");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submittedTid, setSubmittedTid] = useState<string | null>(null);

  const activeAccount =
    accounts.find((a) => a.method === selectedMethod) || accounts[0];

  const isAwaitingVerification = latestSubmission?.status === "PENDING" || Boolean(submittedTid);

  const handleCopy = (label: string, value: string) => {
    try {
      navigator.clipboard.writeText(value);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {}
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("orderNumber", order.orderNumber);
    fd.set("method", selectedMethod);

    startTransition(async () => {
      const res = await submitManualPaymentAction(fd);
      if (!res.success) {
        setError(res.error || "Unable to submit payment receipt.");
        return;
      }
      setSubmittedTid(res.transactionId || "SUBMITTED");
      form.reset();
      router.refresh();
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href={`/courses/${course.slug}`}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0B1B3A] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Course</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Payment Methods & Receipt Submission */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
              <div>
                <h1 className="text-2xl font-heading font-extrabold text-[#0B1B3A]">
                  Complete Payment
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pay via JazzCash, Easypaisa, or Bank Transfer and upload your receipt. Your course unlocks after admin verification.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
                <Lock className="w-3.5 h-3.5" />
                <span>Verified Transfer</span>
              </span>
            </div>

            {/* Latest Submission Status Banner */}
            {latestSubmission && (
              <div
                className={`p-4 rounded-2xl border text-xs space-y-2 ${
                  latestSubmission.status === "REJECTED"
                    ? "bg-rose-50 border-rose-200 text-rose-800"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold">
                    {latestSubmission.status === "REJECTED" ? (
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-600" />
                    )}
                    <span>
                      {getManualPaymentStatusMeta(latestSubmission.status).label}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-[11px]">
                    TID: {latestSubmission.transactionId}
                  </span>
                </div>
                <p>
                  {getManualPaymentMethodLabel(latestSubmission.method)} • Submitted {latestSubmission.createdAtLabel}
                </p>
                {latestSubmission.adminNote && (
                  <p className="font-semibold">
                    Admin Note: {latestSubmission.adminNote}
                  </p>
                )}
                <a
                  href={`/api/payments/${latestSubmission.id}/receipt`}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download My Uploaded Receipt</span>
                </a>
              </div>
            )}

            {submittedTid && !latestSubmission && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  Receipt submitted! Transaction ID{" "}
                  <span className="font-mono font-bold">{submittedTid}</span> is awaiting admin verification. Your course will unlock once approved.
                </div>
              </div>
            )}

            {!isAwaitingVerification && (
              <>
                {/* Method Selector Tabs */}
                <div className="grid grid-cols-3 gap-2.5">
                  {accounts.map((acc) => {
                    const isActive = acc.method === selectedMethod;
                    const Icon =
                      acc.method === "BANK_TRANSFER" ? Building2 : Smartphone;
                    return (
                      <button
                        key={acc.method}
                        type="button"
                        onClick={() => setSelectedMethod(acc.method)}
                        className={`flex flex-col items-center gap-1.5 p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#0B1B3A] text-white border-[#0B1B3A] shadow-md"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 ${
                            isActive ? "text-[#5EEAD4]" : "text-slate-500"
                          }`}
                        />
                        <span>{acc.title}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Account Details Card */}
                <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${activeAccount.badgeClass}`}>
                      {activeAccount.title} Account Details
                    </span>
                    <span className="text-xs font-extrabold text-[#0B1B3A]">
                      Pay Exact: {formatPrice(order.amount)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {activeAccount.instructions}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    {activeAccount.bankName && (
                      <div className="p-3 rounded-xl bg-white border border-slate-200/70">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Bank Name
                        </div>
                        <div className="font-bold text-[#0B1B3A] mt-0.5">
                          {activeAccount.bankName}
                        </div>
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-white border border-slate-200/70">
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        Account Title
                      </div>
                      <div className="font-bold text-[#0B1B3A] mt-0.5">
                        {activeAccount.accountTitle}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-slate-200/70 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Account Number
                        </div>
                        <div className="font-mono font-bold text-[#0B1B3A] mt-0.5">
                          {activeAccount.accountNumber}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy("acct", activeAccount.accountNumber)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                        aria-label="Copy account number"
                      >
                        {copiedKey === "acct" ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {activeAccount.iban && (
                      <div className="sm:col-span-2 p-3 rounded-xl bg-white border border-slate-200/70 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase text-slate-400">
                            IBAN
                          </div>
                          <div className="font-mono font-bold text-[#0B1B3A] mt-0.5 truncate">
                            {activeAccount.iban}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy("iban", activeAccount.iban!)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer shrink-0"
                          aria-label="Copy IBAN"
                        >
                          {copiedKey === "iban" ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Receipt Upload Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2 space-y-1.5">
                      <label htmlFor="pay-tid" className="text-xs font-bold text-[#0B1B3A]">
                        Transaction ID / TID / Bank Reference *
                      </label>
                      <input
                        id="pay-tid"
                        name="transactionId"
                        type="text"
                        required
                        placeholder="e.g. 012345678912 (duplicate IDs are blocked)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="pay-name" className="text-xs font-bold text-[#0B1B3A]">
                        Sender Account Name *
                      </label>
                      <input
                        id="pay-name"
                        name="senderName"
                        type="text"
                        required
                        defaultValue={user.name}
                        placeholder="Name on sending account"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="pay-acct" className="text-xs font-bold text-[#0B1B3A]">
                        Sender Number (Optional)
                      </label>
                      <input
                        id="pay-acct"
                        name="senderAccount"
                        type="text"
                        placeholder="e.g. 0300-1234567"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6B5E]"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label
                        htmlFor="pay-receipt"
                        className="text-xs font-bold text-[#0B1B3A] flex items-center gap-1.5"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#FF6B5E]" />
                        <span>Upload Payment Receipt Screenshot / PDF *</span>
                      </label>
                      <input
                        id="pay-receipt"
                        name="receipt"
                        type="file"
                        required
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#0B1B3A] file:text-white file:text-[11px] file:font-bold hover:file:bg-[#132752]"
                      />
                      <p className="text-[10px] text-slate-400">
                        PDF, JPG, PNG, or WebP • Max 5 MB • Stored privately for admin verification only
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="btn-primary w-full"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Receipt...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Submit Receipt for Verification</span>
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 bg-white/85 backdrop-blur-md rounded-3xl border border-white/90 shadow-lg overflow-hidden">
            {course.thumbnail && (
              <div className="aspect-video bg-slate-900">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B5E]">
                  {course.category.name}
                </span>
                <h2 className="text-base font-extrabold text-[#0B1B3A] mt-0.5">
                  {course.title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Instructor: {course.instructor.name}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Order Reference</span>
                  <span className="font-mono font-bold text-[#0B1B3A]">
                    {order.orderNumber}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Student</span>
                  <span className="font-semibold text-[#0B1B3A]">{user.email}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-[#0B1B3A] pt-2 border-t border-slate-100">
                  <span>Total Payable</span>
                  <span className="text-[#FF6B5E]">{formatPrice(order.amount)}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] text-slate-600 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Duplicate Transaction IDs are automatically blocked. Your receipt is private and reviewed only by Shaheed Muhammad Wazir Academy administrators before unlocking the course.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
