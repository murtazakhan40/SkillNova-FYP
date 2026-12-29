import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  moderateDiscussionAction,
  resolveSafetyReportAction,
} from "@/app/actions/safety";
import { getSafetyCategoryLabel } from "@/lib/safety";
import { formatDate } from "@/lib/utils";
import { ShieldAlert, MessageSquareWarning, CheckCircle2, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSafetyPage() {
  const admin = await requireRole(["ADMIN"]);

  const [reports, reportedDiscussions, notifications] = await Promise.all([
    db.safetyReport.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 50,
    }),
    db.lessonDiscussion.findMany({
      where: { reported: true },
      include: {
        user: { select: { name: true, role: true } },
        lesson: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    getAdminNotifications(),
  ]);

  return (
    <DashboardShell user={admin} notifications={notifications}>
      <div className="space-y-8 max-w-6xl mx-auto">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] tracking-tight">
            Safety &amp; Q&amp;A Moderation
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Review child-safety reports and moderate flagged Q&amp;A comments. No private unmonitored chat exists on Shaheed Muhammad Wazir Academy.
          </p>
        </div>

        {/* Safety Reports */}
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-[#0B1B3A] flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <span>Safety Reports ({reports.length})</span>
          </h2>
          {reports.length === 0 ? (
            <div className="glass-card p-8 text-center text-xs text-slate-500">
              No safety reports submitted.
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        {getSafetyCategoryLabel(r.category)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {r.status}
                      </span>
                      <span className="text-[11px] text-slate-400">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800">{r.description}</p>
                    {r.pageUrl && (
                      <p className="text-[11px] text-slate-500 font-mono">Page: {r.pageUrl}</p>
                    )}
                  </div>
                  {r.status !== "RESOLVED" && (
                    <form action={resolveSafetyReportAction.bind(null, r.id)}>
                      <button type="submit" className="btn-secondary shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Mark Resolved</span>
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Reported Q&A Moderation */}
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-[#0B1B3A] flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-[#FF6B5E]" />
            <span>Reported Q&amp;A Comments ({reportedDiscussions.length})</span>
          </h2>
          {reportedDiscussions.length === 0 ? (
            <div className="glass-card p-8 text-center text-xs text-slate-500">
              No Q&amp;A comments are currently flagged for moderation.
            </div>
          ) : (
            <div className="space-y-3">
              {reportedDiscussions.map((d) => (
                <div key={d.id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#0B1B3A]">
                      {d.user.name} ({d.user.role}) • Lesson: {d.lesson.title}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700">{d.content}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <form action={moderateDiscussionAction.bind(null, d.id, "DISMISS")}>
                      <button type="submit" className="btn-glass">Dismiss Flag</button>
                    </form>
                    <form action={moderateDiscussionAction.bind(null, d.id, "DELETE")}>
                      <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
