import React from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AdmissionApplicationForm } from "@/components/admission/AdmissionApplicationForm";
import { getAdmissionStatusMeta } from "@/lib/admissions";
import { getLearningTypeMeta } from "@/lib/course-types";
import { formatDate } from "@/lib/utils";
import {
  FileText,
  Download,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Lock,
} from "lucide-react";

interface StudentAdmissionsPageProps {
  searchParams: Promise<{ course?: string }>;
}

export const dynamic = "force-dynamic";

export default async function StudentAdmissionsPage({
  searchParams,
}: StudentAdmissionsPageProps) {
  const user = await requireAuth();
  const params = await searchParams;

  const [studentProfile, eligibleCourses, applications, notifications] =
    await Promise.all([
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
      db.course.findMany({
        where: {
          published: true,
          learningType: { in: ["ONLINE", "PRACTICAL"] },
        },
        select: {
          id: true,
          title: true,
          slug: true,
          learningType: true,
          category: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      db.admissionApplication.findMany({
        where: { userId: user.id },
        include: {
          course: {
            select: { title: true, slug: true, learningType: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      getStudentNotifications(user.id),
    ]);

  const defaultCourse = params.course
    ? eligibleCourses.find((c) => c.slug === params.course)
    : undefined;

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
            Online Admissions
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Apply for Online Live &amp; Practical Lab courses and track your review status.
          </p>
        </div>

        {/* Application Form */}
        <AdmissionApplicationForm
          courses={eligibleCourses.map((c) => ({
            id: c.id,
            title: c.title,
            slug: c.slug,
            learningType: c.learningType,
            categoryName: c.category.name,
          }))}
          defaultCourseId={defaultCourse?.id}
          student={
            studentProfile || {
              name: user.name,
            }
          }
        />

        {/* Application Status Tracking */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-heading font-extrabold text-[#0B1B3D]">
              My Applications ({applications.length})
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Private document access enabled</span>
            </span>
          </div>

          {applications.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 p-10 text-center">
              <FileText className="w-9 h-9 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-[#0B1B3D]">
                No Applications Submitted Yet
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Submit an admission application above to join an Online Live or Practical Lab cohort.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {applications.map((app) => {
                const statusMeta = getAdmissionStatusMeta(app.status);
                const typeMeta = getLearningTypeMeta(app.learningType);
                const StatusIcon =
                  app.status === "APPROVED"
                    ? CheckCircle2
                    : app.status === "REJECTED"
                    ? XCircle
                    : Clock;

                return (
                  <div
                    key={app.id}
                    className="bg-white/85 backdrop-blur-md rounded-2xl border border-white/90 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-500">
                            {app.applicationCode}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${typeMeta.badgeClass}`}
                          >
                            {typeMeta.shortLabel}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.badgeClass}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusMeta.label}</span>
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-[#0B1B3D]">
                          {app.course.title}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Submitted {formatDate(app.createdAt)} • {app.idType === "B_FORM" ? "B-Form" : "CNIC"}: <span className="font-mono">{app.idNumber}</span>
                          {app.isMinor && " • Guardian consent verified"}
                        </p>
                      </div>

                      {app.status === "APPROVED" && (
                        <Link
                          href={`/courses/${app.course.slug}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1B3D] hover:bg-[#132752] text-white text-xs font-bold transition-colors shrink-0"
                        >
                          <span>Go to Course</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>

                    {app.adminNote && (
                      <div
                        className={`p-3 rounded-xl text-xs border ${
                          app.status === "REJECTED"
                            ? "bg-rose-50 border-rose-200 text-rose-800"
                            : "bg-slate-50 border-slate-200 text-slate-700"
                        }`}
                      >
                        <span className="font-bold">Admin Note: </span>
                        {app.adminNote}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      <a
                        href={`/api/admissions/${app.id}/documents/id`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{app.idType === "B_FORM" ? "B-Form" : "CNIC"} Document</span>
                      </a>

                      {app.academicDocumentUrl && (
                        <a
                          href={`/api/admissions/${app.id}/documents/academic`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Academic Document</span>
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
