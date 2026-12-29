import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AdminSchoolClient } from "@/components/school/AdminSchoolClient";

export const dynamic = "force-dynamic";

export default async function AdminSchoolPage() {
  const admin = await requireRole(["ADMIN"]);

  const [boards, classes, groups, subjects, notifications] = await Promise.all([
    db.educationBoard.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] }),
    db.schoolClass.findMany({ orderBy: [{ grade: "asc" }] }),
    db.studyGroup.findMany({ orderBy: [{ level: "asc" }, { order: "asc" }] }),
    db.schoolSubject.findMany({
      include: {
        schoolClass: { select: { name: true, grade: true } },
        studyGroup: { select: { name: true } },
        board: { select: { name: true } },
      },
      orderBy: [{ schoolClass: { grade: "asc" } }, { order: "asc" }],
    }),
    getAdminNotifications(),
  ]);

  return (
    <DashboardShell user={admin} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] tracking-tight">
            School Education Management (Class 1–12)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Dynamically manage Pakistani examination boards, classes, Matric/Intermediate groups, and subjects stored in PostgreSQL.
          </p>
        </div>

        <AdminSchoolClient
          boards={boards.map((b) => ({ id: b.id, name: b.name, code: b.code, province: b.province }))}
          classes={classes.map((c) => ({ id: c.id, grade: c.grade, name: c.name, level: c.level }))}
          groups={groups.map((g) => ({
            id: g.id,
            name: g.name,
            code: g.code,
            level: g.level,
            description: g.description,
          }))}
          subjects={subjects.map((s) => ({
            id: s.id,
            name: s.name,
            code: s.code,
            isCompulsory: s.isCompulsory,
            className: s.schoolClass.name,
            groupName: s.studyGroup?.name || null,
            boardName: s.board?.name || null,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
