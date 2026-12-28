import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTrainerNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  TrainerLiveClassesClient,
  TrainerLiveSessionItem,
} from "@/components/live-classes/TrainerLiveClassesClient";

export const dynamic = "force-dynamic";

export default async function TrainerLiveClassesPage() {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  const courseWhere =
    user.role === "ADMIN" ? {} : { instructorId: user.id };

  const [courses, sessions, notifications] = await Promise.all([
    db.course.findMany({
      where: courseWhere,
      select: { id: true, title: true, learningType: true },
      orderBy: { createdAt: "desc" },
    }),
    db.liveClassSession.findMany({
      where:
        user.role === "ADMIN" ? {} : { course: { instructorId: user.id } },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            enrollments: {
              include: {
                user: { select: { id: true, name: true, email: true } },
              },
            },
          },
        },
        attendances: true,
      },
      orderBy: { scheduledAt: "desc" },
    }),
    getTrainerNotifications(user.id),
  ]);

  const items: TrainerLiveSessionItem[] = sessions.map((s) => {
    const attByUser = new Map(s.attendances.map((a) => [a.userId, a]));
    const roster = s.course.enrollments.map((enr) => {
      const att = attByUser.get(enr.user.id);
      return {
        userId: enr.user.id,
        name: enr.user.name,
        email: enr.user.email,
        status: att?.status || null,
        joinedAtLabel: att?.joinedAt
          ? att.joinedAt.toLocaleString("en-PK", {
              dateStyle: "short",
              timeStyle: "short",
            })
          : null,
      };
    });

    const attendanceCount = s.attendances.filter(
      (a) => a.status === "PRESENT" || a.status === "LATE"
    ).length;

    return {
      id: s.id,
      courseId: s.courseId,
      courseTitle: s.course.title,
      title: s.title,
      description: s.description,
      platform: s.platform,
      meetingUrl: s.meetingUrl,
      scheduledAtIso: s.scheduledAt.toISOString(),
      scheduledAtLabel: s.scheduledAt.toLocaleString("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      durationMins: s.durationMins,
      status: s.status,
      attendanceCount,
      enrolledCount: s.course.enrollments.length,
      roster,
    };
  });

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
            Live Class Scheduling
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Schedule Zoom or Google Meet sessions, notify approved students, and manage attendance.
          </p>
        </div>

        <TrainerLiveClassesClient courses={courses} sessions={items} />
      </div>
    </DashboardShell>
  );
}
