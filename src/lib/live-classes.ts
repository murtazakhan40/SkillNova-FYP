import { z } from "zod";

export type LivePlatform = "ZOOM" | "GOOGLE_MEET";
export type LiveSessionStatus = "SCHEDULED" | "LIVE" | "COMPLETED" | "CANCELLED";
export type AttendanceStatus = "PRESENT" | "LATE" | "ABSENT";

const ALLOWED_ZOOM_HOST_SUFFIXES = ["zoom.us", "zoom.com"];
const ALLOWED_MEET_HOSTS = ["meet.google.com"];

/**
 * Strictly validates that a meeting link uses HTTPS and belongs to
 * Zoom (*.zoom.us / *.zoom.com) or Google Meet (meet.google.com).
 */
export function isValidMeetingUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    const isZoom = ALLOWED_ZOOM_HOST_SUFFIXES.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`)
    );
    const isMeet = ALLOWED_MEET_HOSTS.includes(host);
    return isZoom || isMeet;
  } catch {
    return false;
  }
}

export function detectMeetingPlatform(url: string): LivePlatform | null {
  try {
    const host = new URL(url.trim()).hostname.toLowerCase();
    if (
      ALLOWED_ZOOM_HOST_SUFFIXES.some(
        (suffix) => host === suffix || host.endsWith(`.${suffix}`)
      )
    ) {
      return "ZOOM";
    }
    if (ALLOWED_MEET_HOSTS.includes(host)) {
      return "GOOGLE_MEET";
    }
    return null;
  } catch {
    return null;
  }
}

export function getPlatformMeta(platform: string) {
  if (platform === "ZOOM") {
    return {
      label: "Zoom",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    };
  }
  return {
    label: "Google Meet",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
}

export function getSessionStatusMeta(status: string) {
  switch (status.toUpperCase()) {
    case "LIVE":
      return {
        label: "Live Now",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      };
    case "COMPLETED":
      return {
        label: "Completed",
        badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
      };
    case "CANCELLED":
      return {
        label: "Cancelled",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
    default:
      return {
        label: "Scheduled",
        badgeClass: "bg-orange-50 text-[#EA580C] border-orange-200",
      };
  }
}

export function getAttendanceBadgeMeta(status: string) {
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

/**
 * Returns whether a student can currently click "Join" on a session.
 * Join window opens 15 minutes before start and remains open until 30 minutes after end.
 */
export function isJoinWindowOpen(
  scheduledAt: Date,
  durationMins: number,
  status: string,
  now: Date = new Date()
): boolean {
  if (status === "CANCELLED" || status === "COMPLETED") return false;
  if (status === "LIVE") return true;
  const startMs = scheduledAt.getTime();
  const opensAt = startMs - 15 * 60 * 1000;
  const closesAt = startMs + (durationMins + 30) * 60 * 1000;
  const nowMs = now.getTime();
  return nowMs >= opensAt && nowMs <= closesAt;
}

/**
 * Returns true if the session is upcoming within the next `windowHours` hours (default 24h)
 * and has not been cancelled or completed.
 */
export function isUpcomingReminder(
  scheduledAt: Date,
  status: string,
  now: Date = new Date(),
  windowHours: number = 24
): boolean {
  if (status === "CANCELLED" || status === "COMPLETED") return false;
  const diffMs = scheduledAt.getTime() - now.getTime();
  return diffMs > -15 * 60 * 1000 && diffMs <= windowHours * 60 * 60 * 1000;
}

/**
 * Human-friendly countdown label for upcoming classes.
 */
export function formatTimeUntil(scheduledAt: Date, now: Date = new Date()): string {
  const diffMs = scheduledAt.getTime() - now.getTime();
  if (diffMs <= 0 && diffMs > -90 * 60 * 1000) return "Starting now / In progress";
  if (diffMs < 0) return "Started";
  const mins = Math.round(diffMs / 60000);
  if (mins < 60) return `In ${mins} min${mins === 1 ? "" : "s"}`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours < 24) {
    return remMins > 0 ? `In ${hours}h ${remMins}m` : `In ${hours} hour${hours === 1 ? "" : "s"}`;
  }
  const days = Math.floor(hours / 24);
  return `In ${days} day${days === 1 ? "" : "s"}`;
}

export const CreateLiveClassSchema = z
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
    platform: z.enum(["ZOOM", "GOOGLE_MEET"]),
    meetingUrl: z
      .string()
      .trim()
      .refine((v) => isValidMeetingUrl(v), {
        message: "Enter a valid HTTPS Zoom (zoom.us) or Google Meet (meet.google.com) link.",
      }),
    date: z.string().min(1, "Please pick a class date."),
    time: z.string().min(1, "Please pick a class start time."),
    durationMins: z.coerce
      .number()
      .int()
      .min(15, "Duration must be at least 15 minutes.")
      .max(360, "Duration cannot exceed 6 hours.")
      .default(60),
  })
  .superRefine((data, ctx) => {
    const detected = detectMeetingPlatform(data.meetingUrl);
    if (detected && detected !== data.platform) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `The link looks like ${detected === "ZOOM" ? "Zoom" : "Google Meet"}, which doesn't match the selected platform.`,
        path: ["platform"],
      });
    }
    const combined = new Date(`${data.date}T${data.time}`);
    if (Number.isNaN(combined.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid date or time.",
        path: ["date"],
      });
    }
  });

export const MarkAttendanceSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required."),
  userId: z.string().min(1, "Student ID is required."),
  status: z.enum(["PRESENT", "LATE", "ABSENT"]),
  notes: z.string().trim().max(250).optional().nullable().or(z.literal("")),
});
