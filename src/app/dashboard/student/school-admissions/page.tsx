import React from "react";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SchoolAdmissionForm } from "@/components/school/SchoolAdmissionForm";
import { getAdmissionStatusMeta } from "@/lib/admissions";
import { formatDate } from "@/lib/utils";
import { Download, Award, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentSchoolAdmissionsPage() {
  const user = await requireAuth();

  const [student, boards, classes, groups, admissions, notifications] = await Promise.all([
    db.user.findUnique({
      where: { id: user.id },
      select: {
        name: true,
        phone: true,
        age: true,
        parentName: true,
        parentEmail: true,
        parentPhone: true,
        parentRelationship: true,
        parentConsentGiven: true,
      },
    }),
    db.educationBoard.findMany({ where: { isActive: true }, orderBy: [{ order: "asc" }, { name: "asc" }] }),
    db.schoolClass.findMany({
      where: { isActive: true },
      include: {
        subjects: {
          where: { isActive: true },
          select: { id: true, name: true, isCompulsory: true, groupId: true, boardId: true },
          orderBy: [{ order: "asc" }],
        },
      },
      orderBy: [{ grade: "asc" }],
    }),
    db.studyGroup.findMany({ where: { isActive: true }, orderBy: [{ level: "asc" }, { order: "asc" }] }),
    db.schoolAdmission.findMany({
      where: { userId: user.id },
      include: {
        schoolClass: { select: { name: true } },
        studyGroup: { select: { name: true } },
        board: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    getStudentNotifications(user.id),
  ]);

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
            School Admissions (Class 1–12)
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Apply for Primary, Middle, Matric, or Intermediate admission and receive your official Roll Number upon approval.
          </p>
        </div>

        <SchoolAdmissionForm
          boards={boards.map((b) => ({ id: b.id, name: b.name }))}
          classes={classes.map((c) => ({
            id: c.id,
            grade: c.grade,
            name: c.name,
            level: c.level,
            subjects: c.subjects,
          }))}
          groups={groups.map((g) => ({ id: g.id, name: g.name, level: g.level }))}
          student={student || { name: user.name }}
        />

        <section className="space-y-4">
          <h2 className="text-lg font-heading font-extrabold text-[#0B1B3D]">
            My School Applications ({admissions.length})
          </h2>

          {admissions.length === 0 ? (
            <div className="glass-card p-10 text-center">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No Class 1–12 applications submitted yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {admissions.map((a) => {
                const statusMeta = getAdmissionStatusMeta(a.status);
                let parsedSubjects: string[] = [];
                try {
                  parsedSubjects = JSON.parse(a.selectedSubjectsJson);
                } catch {}
                return (
                  <div key={a.id} className="glass-card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-slate-500">{a.applicationCode}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                        {a.rollNumber && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#0B1B3D] text-white">
                            <Award className="w-3 h-3 text-[#FF6B00]" />
                            <span>Roll #: {a.rollNumber}</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400">{formatDate(a.createdAt)}</span>
                    </div>

                    <div className="text-sm font-extrabold text-[#0B1B3D]">
                      {a.schoolClass.name} {a.studyGroup ? `— ${a.studyGroup.name}` : ""} • {a.board.name}
                    </div>
                    <p className="text-xs text-slate-600">
                      {a.medium} Medium • {a.classType} • Previous Result: {a.previousResult}
                    </p>
                    {parsedSubjects.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {parsedSubjects.map((sub) => (
                          <span key={sub} className="px-2 py-0.5 rounded-md bg-slate-100 text-[11px] font-semibold text-slate-700">
                            {sub}
                          </span>
                        ))}
                      </div>
                    )}
                    {a.adminNote && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                        <strong>Admin Note:</strong> {a.adminNote}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <a href={`/api/school-admissions/${a.id}/documents/id`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700">
                        <Download className="w-3.5 h-3.5" />
                        <span>{a.idType === "B_FORM" ? "B-Form" : "CNIC"}</span>
                      </a>
                      {a.resultDocumentKey && (
                        <a href={`/api/school-admissions/${a.id}/documents/result`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700">
                          <Download className="w-3.5 h-3.5" />
                          <span>Result Card</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
