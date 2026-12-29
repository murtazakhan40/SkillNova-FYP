import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { FirstTimeGuideBanner } from "@/components/dashboard/FirstTimeGuideBanner";
import { getAdmissionStatusMeta } from "@/lib/admissions";
import { getManualPaymentStatusMeta } from "@/lib/manual-payments";
import { formatDate, formatPrice } from "@/lib/utils";
import {
  Users,
  Award,
  CheckCircle2,
  Calendar,
  CreditCard,
  Megaphone,
  FileCheck2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ParentDashboardPage() {
  const user = await requireRole(["PARENT", "ADMIN"]);

  // STRICT ISOLATION: fetch ONLY students explicitly linked to this parent
  const links = await db.parentStudentLink.findMany({
    where: { parentId: user.id },
    include: {
      student: {
        select: { id: true, name: true, email: true, age: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const childIds = links.map((l) => l.studentId);

  const [
    courseAdmissions,
    schoolAdmissions,
    liveAttendances,
    practicalBookings,
    quizResults,
    payments,
    broadcastLogs,
  ] = await Promise.all([
    childIds.length > 0
      ? db.admissionApplication.findMany({
          where: { userId: { in: childIds } },
          include: {
            user: { select: { name: true } },
            course: { select: { title: true } },
          },
          orderBy: { createdAt: "desc" },
        })
      : [],
    childIds.length > 0
      ? db.schoolAdmission.findMany({
          where: { userId: { in: childIds } },
          include: {
            user: { select: { name: true } },
            schoolClass: { select: { name: true } },
            board: { select: { name: true } },
          },
          orderBy: { createdAt: "desc" },
        })
      : [],
    childIds.length > 0
      ? db.liveAttendance.findMany({
          where: { userId: { in: childIds } },
          include: {
            user: { select: { name: true } },
            session: { select: { title: true, scheduledAt: true } },
          },
          orderBy: { updatedAt: "desc" },
          take: 15,
        })
      : [],
    childIds.length > 0
      ? db.practicalBooking.findMany({
          where: { userId: { in: childIds }, attendanceStatus: { not: null } },
          include: {
            user: { select: { name: true } },
            session: { select: { title: true, venue: true } },
          },
          orderBy: { updatedAt: "desc" },
          take: 15,
        })
      : [],
    childIds.length > 0
      ? db.quizSubmission.findMany({
          where: { userId: { in: childIds } },
          include: {
            user: { select: { name: true } },
            quiz: {
              select: { title: true, course: { select: { title: true } } },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 15,
        })
      : [],
    childIds.length > 0
      ? db.manualPayment.findMany({
          where: { userId: { in: childIds } },
          include: {
            user: { select: { name: true } },
            order: { select: { orderNumber: true, course: { select: { title: true } } } },
          },
          orderBy: { createdAt: "desc" },
          take: 15,
        })
      : [],
    db.auditLog.findMany({
      where: { action: "BROADCAST_ANNOUNCEMENT" },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const announcements = broadcastLogs
    .map((b) => {
      try {
        const d = JSON.parse(b.details || "{}");
        return {
          id: b.id,
          title: d.title || "Academy Announcement",
          message: d.message || "",
          date: formatDate(b.createdAt),
        };
      } catch {
        return null;
      }
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <DashboardShell user={user} notifications={[]}>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] tracking-tight">
            Parent Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Private family overview showing admissions, attendance, results, fees, and announcements strictly for your linked children.
          </p>
        </div>

        <FirstTimeGuideBanner role="PARENT" />

        {/* Linked Children */}
        <section className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3A]">
            <Users className="w-4 h-4 text-[#FF6B5E]" />
            <span>Linked Children ({links.length})</span>
          </div>
          {links.length === 0 ? (
            <p className="text-xs text-slate-500">
              No children are linked to this parent account yet. Ask Shaheed Muhammad Wazir Academy administration to link your child&apos;s student email.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {links.map((l) => (
                <div key={l.id} className="px-4 py-2 rounded-2xl bg-white border border-slate-200 text-xs">
                  <span className="font-bold text-[#0B1B3A]">{l.student.name}</span>
                  <span className="text-slate-500"> ({l.relationship})</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {childIds.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Admissions */}
            <section className="glass-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3A]">
                <FileCheck2 className="w-4 h-4 text-[#FF6B5E]" />
                <span>Admission Status</span>
              </div>
              {schoolAdmissions.length === 0 && courseAdmissions.length === 0 ? (
                <p className="text-xs text-slate-500">No admissions found for your children.</p>
              ) : (
                <div className="space-y-2.5">
                  {schoolAdmissions.map((a) => (
                    <div key={a.id} className="p-3 rounded-xl bg-white border border-slate-200/80 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1B3A]">{a.user.name} — {a.schoolClass.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getAdmissionStatusMeta(a.status).badgeClass}`}>
                          {getAdmissionStatusMeta(a.status).label}
                        </span>
                      </div>
                      <div className="text-slate-500">
                        {a.board.name} {a.rollNumber ? `• Roll #: ${a.rollNumber}` : ""}
                      </div>
                    </div>
                  ))}
                  {courseAdmissions.map((a) => (
                    <div key={a.id} className="p-3 rounded-xl bg-white border border-slate-200/80 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1B3A]">{a.user.name} — {a.course.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getAdmissionStatusMeta(a.status).badgeClass}`}>
                          {getAdmissionStatusMeta(a.status).label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Attendance */}
            <section className="glass-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3A]">
                <Calendar className="w-4 h-4 text-[#FF6B5E]" />
                <span>Attendance</span>
              </div>
              {liveAttendances.length === 0 && practicalBookings.length === 0 ? (
                <p className="text-xs text-slate-500">No attendance records yet.</p>
              ) : (
                <div className="space-y-2">
                  {liveAttendances.map((att) => (
                    <div key={att.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                      <div>
                        <div className="font-bold text-[#0B1B3A]">{att.user.name} — {att.session.title}</div>
                        <div className="text-[11px] text-slate-500">{formatDate(att.session.scheduledAt)} • Live</div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-[#0B1B3A]">{att.status}</span>
                    </div>
                  ))}
                  {practicalBookings.map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                      <div>
                        <div className="font-bold text-[#0B1B3A]">{b.user.name} — {b.session.title}</div>
                        <div className="text-[11px] text-slate-500">{b.session.venue} • Practical</div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-[#0B1B3A]">{b.attendanceStatus}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Results */}
            <section className="glass-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3A]">
                <Award className="w-4 h-4 text-[#FF6B5E]" />
                <span>Quiz &amp; Exam Results</span>
              </div>
              {quizResults.length === 0 ? (
                <p className="text-xs text-slate-500">No quiz results recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {quizResults.map((q) => (
                    <div key={q.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                      <div>
                        <div className="font-bold text-[#0B1B3A]">{q.user.name} — {q.quiz.title}</div>
                        <div className="text-[11px] text-slate-500">{q.quiz.course.title}</div>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${q.passed ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
                        {q.score}% {q.passed ? "Pass" : "Retake"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Fees & Payments */}
            <section className="glass-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3A]">
                <CreditCard className="w-4 h-4 text-[#FF6B5E]" />
                <span>Fees &amp; Payments</span>
              </div>
              {payments.length === 0 ? (
                <p className="text-xs text-slate-500">No fee submissions found.</p>
              ) : (
                <div className="space-y-2">
                  {payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs">
                      <div>
                        <div className="font-bold text-[#0B1B3A]">{p.user.name} — {p.order.course.title}</div>
                        <div className="text-[11px] text-slate-500">{formatPrice(p.amount)} • {p.method} • TID: {p.transactionId}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getManualPaymentStatusMeta(p.status).badgeClass}`}>
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Announcements */}
        <section className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3A]">
            <Megaphone className="w-4 h-4 text-[#FF6B5E]" />
            <span>Announcements</span>
          </div>
          {announcements.length === 0 ? (
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>No new academy announcements right now.</span>
            </p>
          ) : (
            <div className="space-y-2.5">
              {announcements.map((an) => (
                <div key={an.id} className="p-3 rounded-xl bg-white border border-slate-200/80 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0B1B3A]">{an.title}</span>
                    <span className="text-[10px] text-slate-400">{an.date}</span>
                  </div>
                  <p className="text-slate-600">{an.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
