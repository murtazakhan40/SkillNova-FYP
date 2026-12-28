import React from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { PrintResultCardButton } from "@/components/school/PrintResultCardButton";
import { calculateGrade, calculatePercentage } from "@/lib/school-academics";
import { formatDate } from "@/lib/utils";
import { Calendar, BookOpen, Award, Smile } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentSchoolPortalPage() {
  const user = await requireAuth();

  const [batches, results, notifications] = await Promise.all([
    db.classBatch.findMany({
      where: { isActive: true },
      include: {
        slots: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] },
        homework: { orderBy: { dueDate: "asc" }, take: 10 },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.schoolExamResult.findMany({
      where: { studentEmail: user.email },
      orderBy: { examDate: "desc" },
    }),
    getStudentNotifications(user.id),
  ]);

  const totalObtained = results.reduce((sum, r) => sum + r.marksObtained, 0);
  const totalMax = results.reduce((sum, r) => sum + r.totalMarks, 0);
  const overallPct = calculatePercentage(totalObtained, totalMax);
  const overallGrade = results.length > 0 ? calculateGrade(overallPct) : "-";

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D]">
              School Portal — Timetable, Homework &amp; Results
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              View weekly timetables, homework assignments, chapter tests, monthly exams, and print your result card.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/student/primary" className="btn-glass">
              <Smile className="w-4 h-4 text-[#FF6B00]" />
              <span>Primary Kids Mode</span>
            </Link>
            <PrintResultCardButton />
          </div>
        </div>

        {/* Printable Result Card */}
        <section className="glass-card p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#FF6B00]">
                SkillNova Academy
              </div>
              <h2 className="text-xl font-heading font-extrabold text-[#0B1B3D] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#FF6B00]" />
                <span>Official Academic Result Card</span>
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Student: <strong>{user.name}</strong> ({user.email})
              </p>
            </div>
            {results.length > 0 && (
              <div className="text-right">
                <div className="text-2xl font-black text-[#0B1B3D]">{overallPct}%</div>
                <div className="text-xs font-extrabold text-[#FF6B00]">Grade: {overallGrade}</div>
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <p className="text-xs text-slate-500">No chapter test or monthly exam results recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-3">Exam / Test</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Marks</th>
                    <th className="py-2.5 px-3">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-3 font-bold text-[#0B1B3D]">{r.subjectName}</td>
                      <td className="py-2.5 px-3">{r.title}</td>
                      <td className="py-2.5 px-3">{r.examType === "MONTHLY_EXAM" ? "Monthly Exam" : "Chapter Test"}</td>
                      <td className="py-2.5 px-3 font-mono">{r.marksObtained}/{r.totalMarks}</td>
                      <td className="py-2.5 px-3 font-extrabold text-[#FF6B00]">{r.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Batches, Timetables & Homework */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
          <section className="glass-card p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#0B1B3D] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#FF6B00]" />
              <span>Timetables ({batches.length} Batches)</span>
            </h2>
            {batches.length === 0 ? (
              <p className="text-xs text-slate-500">No batches published yet.</p>
            ) : (
              <div className="space-y-3">
                {batches.map((b) => (
                  <div key={b.id} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-2">
                    <div className="font-bold text-xs text-[#0B1B3D]">{b.name} — {b.timing}</div>
                    {b.slots.length === 0 ? (
                      <p className="text-[11px] text-slate-400">No timetable slots added yet.</p>
                    ) : (
                      <div className="space-y-1">
                        {b.slots.map((s) => (
                          <div key={s.id} className="text-[11px] flex justify-between text-slate-600">
                            <span><strong>{s.dayOfWeek}:</strong> {s.subjectName} ({s.teacherName})</span>
                            <span className="font-mono">{s.startTime}–{s.endTime}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="glass-card p-5 space-y-3">
            <h2 className="text-base font-extrabold text-[#0B1B3D] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#FF6B00]" />
              <span>Homework Assignments</span>
            </h2>
            {batches.every((b) => b.homework.length === 0) ? (
              <p className="text-xs text-slate-500">No homework posted right now.</p>
            ) : (
              <div className="space-y-2.5">
                {batches.flatMap((b) => b.homework).map((h) => (
                  <div key={h.id} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 text-xs space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-[#0B1B3D]">{h.title}</span>
                      <span className="text-[10px] font-bold text-[#FF6B00]">Due {formatDate(h.dueDate)}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">{h.subjectName}</div>
                    <p className="text-slate-600">{h.instructions}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}
