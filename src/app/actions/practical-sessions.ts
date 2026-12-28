"use server";

import { revalidatePath } from "next/cache";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  CreatePracticalSessionSchema,
  MarkPracticalAttendanceSchema,
} from "@/lib/practical-sessions";
import { createNotification } from "@/lib/notifications";

export interface PracticalActionResult {
  success: boolean;
  error?: string;
  sessionId?: string;
  bookingId?: string;
}

function sanitizeText(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

/**
 * Trainer (owner) or Admin creates an in-person practical session with venue, date, time, and seat limit.
 */
export async function createPracticalSessionAction(
  formData: FormData
): Promise<PracticalActionResult> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      return {
        success: false,
        error: "Your trainer account is awaiting admin approval. You cannot create practical sessions yet.",
      };
    }
  }

  const parsed = CreatePracticalSessionSchema.safeParse({
    courseId: formData.get("courseId")?.toString() || "",
    title: formData.get("title")?.toString() || "",
    description: formData.get("description")?.toString() || "",
    venue: formData.get("venue")?.toString() || "",
    date: formData.get("date")?.toString() || "",
    time: formData.get("time")?.toString() || "",
    durationMins: formData.get("durationMins")?.toString() || "120",
    seatLimit: formData.get("seatLimit")?.toString() || "20",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please check all required fields.",
    };
  }

  const data = parsed.data;
  const scheduledAt = new Date(`${data.date}T${data.time}`);

  const course = await db.course.findUnique({
    where: { id: data.courseId },
    select: { id: true, title: true, instructorId: true },
  });

  if (!course) {
    return { success: false, error: "Course not found." };
  }

  if (user.role !== "ADMIN" && course.instructorId !== user.id) {
    return {
      success: false,
      error: "Access Denied: You can only create practical sessions for your own courses.",
    };
  }

  const session = await db.practicalSession.create({
    data: {
      courseId: course.id,
      instructorId: user.id,
      title: sanitizeText(data.title),
      description: sanitizeText(data.description) || null,
      venue: sanitizeText(data.venue),
      scheduledAt,
      durationMins: data.durationMins,
      seatLimit: data.seatLimit,
      status: "OPEN",
    },
  });

  const enrollments = await db.enrollment.findMany({
    where: { courseId: course.id },
    select: { userId: true },
  });

  const whenLabel = scheduledAt.toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  await Promise.all(
    enrollments.map((enr) =>
      createNotification(enr.userId, {
        type: "ACADEMIC",
        title: "New Practical Lab Session Open",
        message: `"${session.title}" at ${session.venue} on ${whenLabel} (${session.seatLimit} seats). Book your seat now!`,
        link: "/dashboard/student/practicals",
      })
    )
  );

  revalidatePath("/dashboard/trainer/practicals");
  revalidatePath("/dashboard/student/practicals");
  return { success: true, sessionId: session.id };
}

/**
 * Approved/enrolled student atomically books a seat in a practical session.
 * Uses PostgreSQL row-level locking (`SELECT ... FOR UPDATE`) inside a transaction
 * so overbooking is mathematically impossible even under concurrent requests.
 */
export async function bookPracticalSeatAction(
  sessionId: string
): Promise<PracticalActionResult> {
  const user = await requireAuth();

  try {
    const result = await db.$transaction(async (tx) => {
      // Lock the session row to serialize concurrent booking requests
      const lockedRows = await tx.$queryRaw<
        Array<{
          id: string;
          courseId: string;
          title: string;
          venue: string;
          seatLimit: number;
          status: string;
          scheduledAt: Date;
        }>
      >`
        SELECT "id", "courseId", "title", "venue", "seatLimit", "status", "scheduledAt"
        FROM "PracticalSession"
        WHERE "id" = ${sessionId}
        FOR UPDATE
      `;

      const session = lockedRows[0];
      if (!session) {
        return { success: false as const, error: "Practical session not found." };
      }

      if (session.status !== "OPEN") {
        return {
          success: false as const,
          error: "This practical session is no longer open for booking.",
        };
      }

      if (session.scheduledAt.getTime() < Date.now()) {
        return {
          success: false as const,
          error: "Booking has closed because this session has already started or passed.",
        };
      }

      // Only approved / enrolled students may book seats
      const enrollment = await tx.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: session.courseId,
          },
        },
        select: { id: true },
      });

      if (!enrollment) {
        return {
          success: false as const,
          error: "Only approved and enrolled students can book seats for this practical session.",
        };
      }

      const existingBooking = await tx.practicalBooking.findUnique({
        where: {
          sessionId_userId: {
            sessionId,
            userId: user.id,
          },
        },
      });

      if (existingBooking?.status === "BOOKED") {
        return {
          success: false as const,
          error: "You already have a seat booked for this session.",
        };
      }

      const activeBookedCount = await tx.practicalBooking.count({
        where: {
          sessionId,
          status: "BOOKED",
        },
      });

      if (activeBookedCount >= session.seatLimit) {
        return {
          success: false as const,
          error: "Sorry, all seats for this practical session are already booked.",
        };
      }

      const booking = await tx.practicalBooking.upsert({
        where: {
          sessionId_userId: {
            sessionId,
            userId: user.id,
          },
        },
        update: {
          status: "BOOKED",
          bookedAt: new Date(),
          cancelledAt: null,
        },
        create: {
          sessionId,
          userId: user.id,
          status: "BOOKED",
        },
      });

      return {
        success: true as const,
        bookingId: booking.id,
        sessionTitle: session.title,
        venue: session.venue,
      };
    });

    if (!result.success) {
      return result;
    }

    await createNotification(user.id, {
      type: "ENROLLMENT",
      title: "Practical Seat Confirmed",
      message: `Your seat is booked for "${result.sessionTitle}" at ${result.venue}.`,
      link: "/dashboard/student/practicals",
    });

    revalidatePath("/dashboard/student/practicals");
    revalidatePath("/dashboard/trainer/practicals");
    return { success: true, bookingId: result.bookingId, sessionId };
  } catch (err) {
    console.error("bookPracticalSeatAction error:", err);
    return {
      success: false,
      error: "Unable to book a seat right now. Please try again.",
    };
  }
}

/**
 * Student cancels their own booked seat, freeing it atomically for other students.
 */
export async function cancelPracticalSeatAction(
  sessionId: string
): Promise<PracticalActionResult> {
  const user = await requireAuth();

  const existing = await db.practicalBooking.findUnique({
    where: {
      sessionId_userId: {
        sessionId,
        userId: user.id,
      },
    },
    include: {
      session: { select: { title: true, status: true } },
    },
  });

  if (!existing || existing.status !== "BOOKED") {
    return { success: false, error: "No active seat booking found for this session." };
  }

  await db.practicalBooking.update({
    where: { id: existing.id },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
    },
  });

  revalidatePath("/dashboard/student/practicals");
  revalidatePath("/dashboard/trainer/practicals");
  return { success: true, sessionId };
}

/**
 * Trainer (owner) or Admin marks attendance (PRESENT, LATE, ABSENT) for a booked student.
 */
export async function markPracticalAttendanceAction(
  formData: FormData
): Promise<PracticalActionResult> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      return {
        success: false,
        error: "Your trainer account is awaiting admin approval. You cannot create practical sessions yet.",
      };
    }
  }

  const parsed = MarkPracticalAttendanceSchema.safeParse({
    bookingId: formData.get("bookingId")?.toString() || "",
    attendanceStatus: formData.get("attendanceStatus")?.toString() || "PRESENT",
    attendanceNote: formData.get("attendanceNote")?.toString() || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid attendance update.",
    };
  }

  const booking = await db.practicalBooking.findUnique({
    where: { id: parsed.data.bookingId },
    include: {
      session: {
        include: { course: { select: { instructorId: true } } },
      },
    },
  });

  if (!booking) {
    return { success: false, error: "Booking not found." };
  }

  if (user.role !== "ADMIN" && booking.session.course.instructorId !== user.id) {
    return { success: false, error: "Access Denied." };
  }

  await db.practicalBooking.update({
    where: { id: booking.id },
    data: {
      attendanceStatus: parsed.data.attendanceStatus,
      attendanceNote: sanitizeText(parsed.data.attendanceNote) || null,
    },
  });

  revalidatePath("/dashboard/trainer/practicals");
  revalidatePath("/dashboard/student/practicals");
  return { success: true, bookingId: booking.id };
}

/**
 * Trainer (owner) or Admin updates session status (OPEN, COMPLETED, CANCELLED).
 */
export async function updatePracticalSessionStatusAction(
  sessionId: string,
  status: "OPEN" | "COMPLETED" | "CANCELLED"
): Promise<PracticalActionResult> {
  const user = await requireRole(["TRAINER", "ADMIN"]);

  if (user.role === "TRAINER") {
    const dbTrainer = await db.user.findUnique({
      where: { id: user.id },
      select: { trainerApprovalStatus: true },
    });
    if (dbTrainer?.trainerApprovalStatus !== "APPROVED") {
      return {
        success: false,
        error: "Your trainer account is awaiting admin approval. You cannot create practical sessions yet.",
      };
    }
  }

  const existing = await db.practicalSession.findUnique({
    where: { id: sessionId },
    include: { course: { select: { instructorId: true, title: true } } },
  });

  if (!existing) {
    return { success: false, error: "Session not found." };
  }

  if (user.role !== "ADMIN" && existing.course.instructorId !== user.id) {
    return { success: false, error: "Access Denied." };
  }

  await db.practicalSession.update({
    where: { id: sessionId },
    data: { status },
  });

  if (status === "CANCELLED") {
    const booked = await db.practicalBooking.findMany({
      where: { sessionId, status: "BOOKED" },
      select: { userId: true },
    });
    await Promise.all(
      booked.map((b) =>
        createNotification(b.userId, {
          type: "ACADEMIC",
          title: "Practical Session Cancelled",
          message: `"${existing.title}" (${existing.course.title}) at ${existing.venue} has been cancelled.`,
          link: "/dashboard/student/practicals",
        })
      )
    );
  }

  revalidatePath("/dashboard/trainer/practicals");
  revalidatePath("/dashboard/student/practicals");
  return { success: true, sessionId };
}
