import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AdminSchoolBatchesClient } from "@/components/school/AdminSchoolBatchesClient";

export const dynamic = "force-dynamic";

export default async function AdminSchoolBatchesPage() {
  const user = await requireRole(["ADMIN", "TRAINER"]);
  const [classes, batches, results, notifications] = await Promise.all([
    db.schoolClass.findMany({ orderBy: [{ grade: "asc" }], select: { id: true, name: true } }),
    db.classBatch.findMany({
      include: { _count: { select: { slots: true, homework: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.schoolExamResult.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    getAdminNotifications(),
  ]);

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D]">
            Batches, Timetables, Homework &amp; Exams
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Manage class batches, weekly timetables, homework assignments, chapter tests, and monthly exam results.
          </p>
        </div>
        <AdminSchoolBatchesClient
          classes={classes}
          batches={batches.map((b) => ({
            id: b.id,
            name: b.name,
            timing: b.timing,
            medium: b.medium,
            slotCount: b._count.slots,
            hwCount: b._count.homework,
          }))}
          results={results.map((r) => ({
            id: r.id,
            studentName: r.studentName,
            studentEmail: r.studentEmail,
            className: r.className,
            subjectName: r.subjectName,
            examType: r.examType,
            title: r.title,
            marksObtained: r.marksObtained,
            totalMarks: r.totalMarks,
            grade: r.grade,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
