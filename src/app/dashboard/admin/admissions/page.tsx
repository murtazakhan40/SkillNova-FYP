import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  AdminAdmissionReviewTable,
  AdminAdmissionItem,
} from "@/components/admission/AdminAdmissionReviewTable";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAdmissionsPage() {
  const admin = await requireRole(["ADMIN"]);

  const [applications, notifications] = await Promise.all([
    db.admissionApplication.findMany({
      include: {
        user: { select: { email: true } },
        course: { select: { title: true, slug: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    getAdminNotifications(),
  ]);

  const items: AdminAdmissionItem[] = applications.map((app) => ({
    id: app.id,
    applicationCode: app.applicationCode,
    status: app.status,
    learningType: app.learningType,
    fullName: app.fullName,
    phone: app.phone,
    idType: app.idType,
    idNumber: app.idNumber,
    city: app.city,
    educationLevel: app.educationLevel,
    motivation: app.motivation,
    age: app.age,
    isMinor: app.isMinor,
    parentName: app.parentName,
    parentEmail: app.parentEmail,
    parentPhone: app.parentPhone,
    parentRelationship: app.parentRelationship,
    parentConsentGiven: app.parentConsentGiven,
    hasAcademicDoc: Boolean(app.academicDocumentUrl),
    adminNote: app.adminNote,
    createdAtLabel: formatDate(app.createdAt),
    reviewedAtLabel: app.reviewedAt ? formatDate(app.reviewedAt) : null,
    courseTitle: app.course.title,
    courseSlug: app.course.slug,
    userEmail: app.user.email,
  }));

  return (
    <DashboardShell user={admin} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
            Admission Review Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Verify CNIC/B-Form documents, guardian consent, and approve or reject Online &amp; Practical applications.
          </p>
        </div>
        <AdminAdmissionReviewTable applications={items} />
      </div>
    </DashboardShell>
  );
}
