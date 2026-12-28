import { describe, it, expect } from "vitest";
import {
  CreateLiveClassSchema,
  MarkAttendanceSchema,
  detectMeetingPlatform,
  formatTimeUntil,
  isJoinWindowOpen,
  isUpcomingReminder,
  isValidMeetingUrl,
} from "@/lib/live-classes";

describe("live-classes helpers", () => {
  it("validates HTTPS Zoom and Google Meet URLs and rejects unsafe/other links", () => {
    expect(isValidMeetingUrl("https://zoom.us/j/123456789")).toBe(true);
    expect(isValidMeetingUrl("https://us02web.zoom.us/j/987654321?pwd=abc")).toBe(true);
    expect(isValidMeetingUrl("https://meet.google.com/abc-defg-hij")).toBe(true);
    expect(isValidMeetingUrl("http://zoom.us/j/123")).toBe(false);
    expect(isValidMeetingUrl("https://evil-zoom.us.attacker.com/j/123")).toBe(false);
    expect(isValidMeetingUrl("javascript:alert(1)")).toBe(false);
    expect(isValidMeetingUrl("https://example.com/meeting")).toBe(false);
  });

  it("detects meeting platform accurately", () => {
    expect(detectMeetingPlatform("https://us05web.zoom.us/j/111")).toBe("ZOOM");
    expect(detectMeetingPlatform("https://meet.google.com/xyz-abcd-efg")).toBe("GOOGLE_MEET");
    expect(detectMeetingPlatform("https://teams.microsoft.com/l/meetup")).toBeNull();
  });

  it("opens join window 15 minutes before start through 30 minutes after end", () => {
    const start = new Date("2026-12-30T10:00:00Z");
    expect(isJoinWindowOpen(start, 60, "SCHEDULED", new Date("2026-12-30T09:40:00Z"))).toBe(false);
    expect(isJoinWindowOpen(start, 60, "SCHEDULED", new Date("2026-12-30T09:45:00Z"))).toBe(true);
    expect(isJoinWindowOpen(start, 60, "SCHEDULED", new Date("2026-12-30T10:30:00Z"))).toBe(true);
    expect(isJoinWindowOpen(start, 60, "SCHEDULED", new Date("2026-12-30T11:31:00Z"))).toBe(false);
    expect(isJoinWindowOpen(start, 60, "LIVE", new Date("2026-12-30T08:00:00Z"))).toBe(true);
    expect(isJoinWindowOpen(start, 60, "CANCELLED", new Date("2026-12-30T10:00:00Z"))).toBe(false);
  });

  it("identifies upcoming reminders within 24 hours", () => {
    const now = new Date("2026-12-30T10:00:00Z");
    expect(isUpcomingReminder(new Date("2026-12-30T12:00:00Z"), "SCHEDULED", now)).toBe(true);
    expect(isUpcomingReminder(new Date("2026-12-31T12:00:00Z"), "SCHEDULED", now)).toBe(false);
    expect(isUpcomingReminder(new Date("2026-12-30T12:00:00Z"), "CANCELLED", now)).toBe(false);
  });

  it("formats countdown labels cleanly", () => {
    const now = new Date("2026-12-30T10:00:00Z");
    expect(formatTimeUntil(new Date("2026-12-30T10:30:00Z"), now)).toBe("In 30 mins");
    expect(formatTimeUntil(new Date("2026-12-30T12:15:00Z"), now)).toBe("In 2h 15m");
    expect(formatTimeUntil(new Date("2027-01-01T10:00:00Z"), now)).toBe("In 2 days");
  });

  it("validates CreateLiveClassSchema including platform/link match", () => {
    const valid = CreateLiveClassSchema.safeParse({
      courseId: "c1",
      title: "Live React Review",
      platform: "ZOOM",
      meetingUrl: "https://zoom.us/j/123456789",
      date: "2026-12-31",
      time: "18:00",
      durationMins: 60,
    });
    expect(valid.success).toBe(true);

    const mismatch = CreateLiveClassSchema.safeParse({
      courseId: "c1",
      title: "Live React Review",
      platform: "ZOOM",
      meetingUrl: "https://meet.google.com/abc-defg-hij",
      date: "2026-12-31",
      time: "18:00",
      durationMins: 60,
    });
    expect(mismatch.success).toBe(false);
  });

  it("validates MarkAttendanceSchema statuses", () => {
    expect(
      MarkAttendanceSchema.safeParse({
        sessionId: "s1",
        userId: "u1",
        status: "PRESENT",
      }).success
    ).toBe(true);
    expect(
      MarkAttendanceSchema.safeParse({
        sessionId: "s1",
        userId: "u1",
        status: "EXCUSED",
      }).success
    ).toBe(false);
  });
});
