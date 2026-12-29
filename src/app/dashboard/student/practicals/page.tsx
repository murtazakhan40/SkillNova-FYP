import React from "react";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { isPracticalSessionPast } from "@/lib/practical-sessions";
import {
  StudentPracticalsClient,
  StudentPracticalSessionItem,
} from "@/components/practicals/StudentPracticalsClient";

export const dynamic = "force-dynamic";

export default async function StudentPracticalsPage() {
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
      ? await db.practicalSession.findMany({
          where: { courseId: { in: courseIds } },
          include: {
            course: { select: { title: true } },
            instructor: { select: { name: true } },
            bookings: {
              where: { status: "BOOKED" },
              select: { userId: true, status: true, attendanceStatus: true },
            },
          },
          orderBy: { scheduledAt: "asc" },
        })
      : [];

  const items: StudentPracticalSessionItem[] = sessions.map((s) => {
    const myBooking = s.bookings.find((b) => b.userId === user.id);
    return {
      id: s.id,
      courseTitle: s.course.title,
      instructorName: s.instructor.name,
      title: s.title,
      description: s.description,
      venue: s.venue,
      scheduledAtIso: s.scheduledAt.toISOString(),
      scheduledAtLabel: s.scheduledAt.toLocaleString("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      isPast: isPracticalSessionPast(s.scheduledAt),
      durationMins: s.durationMins,
      seatLimit: s.seatLimit,
      bookedCount: s.bookings.length,
      status: s.status,
      myBookingStatus: myBooking?.status || null,
      myAttendanceStatus: myBooking?.attendanceStatus || null,
    };
  });

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] tracking-tight">
            Practical Lab Sessions
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Book or cancel in-person lab seats for your approved courses. Seats are strictly limited.
          </p>
        </div>

        <StudentPracticalsClient sessions={items} />
      </div>
    </DashboardShell>
  );
}
