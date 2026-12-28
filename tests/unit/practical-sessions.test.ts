import { describe, it, expect } from "vitest";
import {
  CreatePracticalSessionSchema,
  MarkPracticalAttendanceSchema,
  canBookSeat,
  getSeatsRemaining,
} from "@/lib/practical-sessions";

describe("practical-sessions helpers", () => {
  it("calculates remaining seats safely without going negative", () => {
    expect(getSeatsRemaining(20, 5)).toBe(15);
    expect(getSeatsRemaining(20, 20)).toBe(0);
    expect(getSeatsRemaining(20, 25)).toBe(0);
  });

  it("prevents overbooking, duplicate bookings, closed sessions, and past sessions", () => {
    const future = new Date("2026-12-31T10:00:00Z");
    const now = new Date("2026-12-28T10:00:00Z");

    expect(canBookSeat(10, 9, "OPEN", future, false, now).allowed).toBe(true);
    expect(canBookSeat(10, 10, "OPEN", future, false, now).allowed).toBe(false);
    expect(canBookSeat(10, 5, "OPEN", future, true, now).allowed).toBe(false);
    expect(canBookSeat(10, 5, "CANCELLED", future, false, now).allowed).toBe(false);
    expect(canBookSeat(10, 5, "COMPLETED", future, false, now).allowed).toBe(false);
    expect(canBookSeat(10, 5, "OPEN", new Date("2026-12-27T10:00:00Z"), false, now).allowed).toBe(false);
  });

  it("validates CreatePracticalSessionSchema with seat limit and venue", () => {
    expect(
      CreatePracticalSessionSchema.safeParse({
        courseId: "c1",
        title: "Networking Lab 1",
        venue: "CS Block Room 204",
        date: "2026-12-31",
        time: "14:00",
        durationMins: 120,
        seatLimit: 25,
      }).success
    ).toBe(true);

    expect(
      CreatePracticalSessionSchema.safeParse({
        courseId: "c1",
        title: "Networking Lab 1",
        venue: "CS Block Room 204",
        date: "2026-12-31",
        time: "14:00",
        durationMins: 120,
        seatLimit: 0,
      }).success
    ).toBe(false);
  });

  it("validates MarkPracticalAttendanceSchema", () => {
    expect(
      MarkPracticalAttendanceSchema.safeParse({
        bookingId: "b1",
        attendanceStatus: "PRESENT",
      }).success
    ).toBe(true);
    expect(
      MarkPracticalAttendanceSchema.safeParse({
        bookingId: "b1",
        attendanceStatus: "LATE",
      }).success
    ).toBe(true);
    expect(
      MarkPracticalAttendanceSchema.safeParse({
        bookingId: "b1",
        attendanceStatus: "INVALID",
      }).success
    ).toBe(false);
  });
});
