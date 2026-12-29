"use client";

import React, { useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { submitSafetyReportAction } from "@/app/actions/safety";
import { Flag, X, ShieldAlert, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export function SafetyReportButton() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("pageUrl", pathname || "/");

    startTransition(async () => {
      const res = await submitSafetyReportAction(fd);
      if (!res.success) {
        setError(res.error || "Could not submit report.");
        return;
      }
      setSent(true);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSent(false);
          setError(null);
          setOpen(true);
        }}
        className="w-full flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer"
      >
        <Flag className="w-4 h-4 text-rose-400" />
        <span>Report a Safety Concern</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 liquid-glass-backdrop"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-label="Report a safety concern"
            className="relative z-10 w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4 text-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#0B1B3A]">
                    Report a Safety Concern
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Sent privately to Shaheed Muhammad Wazir Academy administrators.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close safety report dialog"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sent ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Report Sent Privately</span>
                </div>
                <p>Thank you. Our admin team has been notified and will review this promptly.</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn-secondary w-full mt-2"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="glass-label mb-1" htmlFor="safety-cat">
                    What are you reporting? *
                  </label>
                  <select id="safety-cat" name="category" className="glass-input">
                    <option value="INAPPROPRIATE_CONTENT">Inappropriate Content</option>
                    <option value="BULLYING">Bullying or Harassment</option>
                    <option value="UNSAFE_BEHAVIOR">Unsafe Behavior</option>
                    <option value="PRIVACY">Privacy / Data Concern</option>
                    <option value="OTHER">Other Safety Concern</option>
                  </select>
                </div>

                <div>
                  <label className="glass-label mb-1" htmlFor="safety-desc">
                    Describe what happened *
                  </label>
                  <textarea
                    id="safety-desc"
                    name="description"
                    required
                    minLength={10}
                    rows={4}
                    placeholder="Please include any helpful details so admins can act quickly..."
                    className="glass-input"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button type="button" onClick={() => setOpen(false)} className="btn-glass">
                    Cancel
                  </button>
                  <button type="submit" disabled={isPending} className="btn-primary">
                    {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Submit Report</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
