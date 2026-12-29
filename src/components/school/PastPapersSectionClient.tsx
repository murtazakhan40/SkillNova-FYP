"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { PastPaperView } from "@/lib/past-papers";
import {
  createPastPaperAction,
  togglePastPaperActiveAction,
} from "@/app/actions/past-papers";

export function PastPapersSectionClient({
  classGrade,
  isAdmin,
  subjectOptions,
  papers,
}: {
  classGrade: number;
  isAdmin: boolean;
  subjectOptions: { id: string; name: string }[];
  papers: PastPaperView[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleAddPaper = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsg(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("classGrade", String(classGrade));

    startTransition(async () => {
      const res = await createPastPaperAction(formData);
      if (res.success) {
        form.reset();
        setMsg({ ok: true, text: "Permission-verified paper published!" });
        router.refresh();
      } else {
        setMsg({ ok: false, text: res.error || "Could not add paper." });
      }
    });
  };

  const handleHide = (id: string) => {
    startTransition(async () => {
      await togglePastPaperActiveAction(id, false);
      router.refresh();
    });
  };

  return (
    <section id="paper-guidelines" className="space-y-6 pt-4">
      <div className="glass-card p-6 sm:p-8 space-y-5 border-2 border-emerald-200/80">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Permission-Verified Papers Only</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A]">
              Class {classGrade} Past Papers &amp; Original Model Papers
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              To respect copyright, Shaheed Muhammad Wazir Academy only publishes past papers and original model papers that we own or have explicit permission to share.
            </p>
          </div>
        </div>

        {/* Papers Grid */}
        {papers.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-sm text-slate-600">
            No permission-verified papers published yet for Class {classGrade}.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {papers.map((paper) => (
              <div
                key={paper.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                      {paper.subjectName}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{paper.year}</span>
                  </div>
                  <h3 className="text-base font-heading font-extrabold text-[#0B1B3A] leading-snug">
                    {paper.title}
                  </h3>
                  <p className="text-xs text-slate-600">{paper.boardName}</p>
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{paper.permissionSource}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={paper.fileUrl}
                    target={paper.fileUrl.startsWith("https://") ? "_blank" : undefined}
                    rel={paper.fileUrl.startsWith("https://") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B5E] hover:text-[#0F766E]"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Open Paper</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  {isAdmin && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleHide(paper.id)}
                      aria-label={`Hide ${paper.title}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Admin-Only Upload Form */}
        {isAdmin && (
          <form onSubmit={handleAddPaper} className="mt-6 pt-6 border-t border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-sm font-heading font-extrabold text-[#0B1B3A]">
              <Plus className="w-4 h-4 text-[#FF6B5E]" />
              <span>Admin: Add Permission-Verified Paper</span>
            </div>

            {msg && (
              <div
                className={`p-3 rounded-xl text-xs font-bold border ${
                  msg.ok
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}
              >
                {msg.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input name="title" required placeholder="Paper Title" className="glass-input text-xs" />
              <select name="subjectId" required className="glass-input text-xs">
                {subjectOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input name="boardName" required placeholder="Board (e.g. FBISE / Original)" className="glass-input text-xs" />
              <input name="year" type="number" min={1990} max={2035} defaultValue={2026} required className="glass-input text-xs" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input name="fileUrl" required placeholder="HTTPS link or /relative/path.pdf" className="glass-input text-xs" />
              <input name="permissionSource" required placeholder="Permission source (e.g. Written Board Permission)" className="glass-input text-xs" />
            </div>

            <label className="flex items-start gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                name="permissionConfirmed"
                required
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                I confirm Shaheed Muhammad Wazir Academy owns the copyright or has written permission to share this paper publicly.
              </span>
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2.5 rounded-xl bg-[#0B1B3A] hover:bg-[#132B5E] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Publish Permission-Verified Paper"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
