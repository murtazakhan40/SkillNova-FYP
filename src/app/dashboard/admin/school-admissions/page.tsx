import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  AdminSchoolAdmissionsClient,
  AdminSchoolAdmissionItem,
} from "@/components/school/AdminSchoolAdmissionsClient";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminSchoolAdmissionsPage() {
  const admin = await requireRole(["ADMIN"]);

  const [admissions, notifications] = await Promise.all([
    db.schoolAdmission.findMany({
      include: {
        schoolClass: { select: { name: true } },
        studyGroup: { select: { name: true } },
        board: { select: { name: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    getAdminNotifications(),
  ]);

  const items: AdminSchoolAdmissionItem[] = admissions.map((a) => {
    let subjects: string[] = [];
    try {
      subjects = JSON.parse(a.selectedSubjectsJson);
    } catch {}
    return {
      id: a.id,
      applicationCode: a.applicationCode,
      rollNumber: a.rollNumber,
      status: a.status,
      fullName: a.fullName,
      phone: a.phone,
      city: a.city,
      age: a.age,
      idType: a.idType,
      idNumber: a.idNumber,
      medium: a.medium,
      classType: a.classType,
      className: a.schoolClass.name,
      groupName: a.studyGroup?.name || null,
      boardName: a.board.name,
      previousResult: a.previousResult,
      subjects,
      isMinor: a.isMinor,
      parentName: a.parentName,
      parentEmail: a.parentEmail,
      parentPhone: a.parentPhone,
      parentConsentGiven: a.parentConsentGiven,
      hasResultDoc: Boolean(a.resultDocumentKey),
      adminNote: a.adminNote,
      createdAtLabel: formatDate(a.createdAt),
    };
  });

  return (
    <DashboardShell user={admin} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
            Class 1–12 Admission Reviews
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Review B-Form/CNIC, previous results, and guardian consent. Approving automatically assigns a unique Roll Number.
          </p>
        </div>
        <AdminSchoolAdmissionsClient admissions={items} />
      </div>
    </DashboardShell>
  );
}
