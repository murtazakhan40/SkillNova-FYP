import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTrainerNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  TrainerPracticalsClient,
  TrainerPracticalSessionItem,
} from "@/components/practicals/TrainerPracticalsClient";

export const dynamic = "force-dynamic";

export default async function TrainerPracticalsPage() {
  const user = await requireRole(["TRAINER", "ADMIN"]);
  const courseWhere = user.role === "ADMIN" ? {} : { instructorId: user.id };

  const [courses, sessions, notifications] = await Promise.all([
    db.course.findMany({
      where: courseWhere,
      select: { id: true, title: true, learningType: true },
      orderBy: { createdAt: "desc" },
    }),
    db.practicalSession.findMany({
      where: user.role === "ADMIN" ? {} : { course: { instructorId: user.id } },
      include: {
        course: { select: { title: true } },
        bookings: {
          where: { status: "BOOKED" },
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { bookedAt: "asc" },
        },
      },
      orderBy: { scheduledAt: "desc" },
    }),
    getTrainerNotifications(user.id),
  ]);

  const items: TrainerPracticalSessionItem[] = sessions.map((s) => ({
    id: s.id,
    courseTitle: s.course.title,
    title: s.title,
    description: s.description,
    venue: s.venue,
    scheduledAtLabel: s.scheduledAt.toLocaleString("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    durationMins: s.durationMins,
    seatLimit: s.seatLimit,
    bookedCount: s.bookings.length,
    status: s.status,
    roster: s.bookings.map((b) => ({
      bookingId: b.id,
      userId: b.user.id,
      name: b.user.name,
      email: b.user.email,
      attendanceStatus: b.attendanceStatus,
    })),
  }));

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] tracking-tight">
            Practical Lab Sessions
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Manage in-person venues, strict seat limits, and student lab attendance.
          </p>
        </div>

        <TrainerPracticalsClient courses={courses} sessions={items} />
      </div>
    </DashboardShell>
  );
}
