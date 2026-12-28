import React from "react";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  StudentLiveClassesClient,
  StudentLiveSessionItem,
} from "@/components/live-classes/StudentLiveClassesClient";

export const dynamic = "force-dynamic";

export default async function StudentLiveClassesPage() {
  const user = await requireAuth();

  const [enrollments, notifications] = await Promise.all([
    db.enrollment.findMany({
      where: { userId: user.id },
      select: { courseId: true },
    }),
    getStudentNotifications(user.id),
  ]);

  const courseIds = enrollments.map((e) => e.courseId);

  const sessions =
    courseIds.length > 0
      ? await db.liveClassSession.findMany({
          where: { courseId: { in: courseIds } },
          select: {
            id: true,
            title: true,
            description: true,
            platform: true,
            scheduledAt: true,
            durationMins: true,
            status: true,
            course: { select: { title: true } },
            instructor: { select: { name: true } },
            attendances: {
              where: { userId: user.id },
              select: { status: true, joinedAt: true },
            },
          },
          orderBy: { scheduledAt: "asc" },
        })
      : [];

  const items: StudentLiveSessionItem[] = sessions.map((s) => {
    const myAtt = s.attendances[0];
    return {
      id: s.id,
      courseTitle: s.course.title,
      instructorName: s.instructor.name,
      title: s.title,
      description: s.description,
      platform: s.platform,
      scheduledAtIso: s.scheduledAt.toISOString(),
      scheduledAtLabel: s.scheduledAt.toLocaleString("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      durationMins: s.durationMins,
      status: s.status,
      myAttendanceStatus: myAtt?.status || null,
      myJoinedAtLabel: myAtt?.joinedAt
        ? myAtt.joinedAt.toLocaleString("en-PK", {
            dateStyle: "short",
            timeStyle: "short",
          })
        : null,
    };
  });

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
            Live Class Timetable
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            View upcoming Zoom &amp; Google Meet sessions, join live classes, and track your attendance.
          </p>
        </div>

        <StudentLiveClassesClient sessions={items} />
      </div>
    </DashboardShell>
  );
}
