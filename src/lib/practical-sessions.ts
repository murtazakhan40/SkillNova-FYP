import { z } from "zod";

export type PracticalSessionStatus = "OPEN" | "COMPLETED" | "CANCELLED";
export type PracticalBookingStatus = "BOOKED" | "CANCELLED";
export type PracticalAttendanceStatus = "PRESENT" | "LATE" | "ABSENT";

export function getSeatsRemaining(seatLimit: number, bookedCount: number): number {
  return Math.max(0, seatLimit - bookedCount);
}

export function isPracticalSessionPast(scheduledAt: Date): boolean {
  return scheduledAt.getTime() < Date.now();
}

export function canBookSeat(
  seatLimit: number,
  bookedCount: number,
  status: string,
  scheduledAt: Date,
  alreadyBooked: boolean,
  now: Date = new Date()
): { allowed: boolean; reason?: string } {
  if (alreadyBooked) {
    return { allowed: false, reason: "You already have a booked seat for this session." };
  }
  if (status !== "OPEN") {
    return { allowed: false, reason: "This session is no longer open for booking." };
  }
  if (scheduledAt.getTime() < now.getTime()) {
    return { allowed: false, reason: "This session has already started or passed." };
  }
  if (bookedCount >= seatLimit) {
    return { allowed: false, reason: "All seats are full." };
  }
  return { allowed: true };
}

export function getPracticalSessionStatusMeta(status: string, seatsLeft: number) {
  if (status === "CANCELLED") {
    return {
      label: "Cancelled",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    };
  }
  if (status === "COMPLETED") {
    return {
      label: "Completed",
      badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
    };
  }
  if (seatsLeft <= 0) {
    return {
      label: "Full",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  return {
    label: "Open",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
}

export function getPracticalAttendanceMeta(status: string) {
  switch (status.toUpperCase()) {
    case "PRESENT":
      return {
        label: "Present",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "LATE":
      return {
        label: "Late",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
    default:
      return {
        label: "Absent",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      };
  }
}

export const CreatePracticalSessionSchema = z
  .object({
    courseId: z.string().min(1, "Please select a course."),
    title: z
      .string()
      .trim()
      .min(3, "Session title must be at least 3 characters.")
      .max(120, "Title cannot exceed 120 characters."),
    description: z
      .string()
      .trim()
      .max(600, "Description cannot exceed 600 characters.")
      .optional()
      .nullable()
      .or(z.literal("")),
    venue: z
      .string()
      .trim()
      .min(3, "Please enter a lab / venue name.")
      .max(160, "Venue cannot exceed 160 characters."),
    date: z.string().min(1, "Please select a date."),
    time: z.string().min(1, "Please select a start time."),
    durationMins: z.coerce
      .number()
      .int()
      .min(30, "Duration must be at least 30 minutes.")
      .max(480, "Duration cannot exceed 8 hours.")
      .default(120),
    seatLimit: z.coerce
      .number()
      .int("Seat limit must be a whole number.")
      .min(1, "Seat limit must be at least 1.")
      .max(500, "Seat limit cannot exceed 500."),
  })
  .superRefine((data, ctx) => {
    const dt = new Date(`${data.date}T${data.time}`);
    if (Number.isNaN(dt.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid date or time.",
        path: ["date"],
      });
    }
  });

export const MarkPracticalAttendanceSchema = z.object({
  bookingId: z.string().min(1, "Booking ID is required."),
  attendanceStatus: z.enum(["PRESENT", "LATE", "ABSENT"]),
  attendanceNote: z.string().trim().max(250).optional().nullable().or(z.literal("")),
});
