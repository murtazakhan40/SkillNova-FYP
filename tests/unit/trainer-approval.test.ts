import { describe, it, expect } from "vitest";
import {
  getTrainerApprovalMeta,
  isTrainerApproved,
  normalizeTrainerApprovalStatus,
} from "@/lib/trainer-approval";

describe("trainer approval helpers", () => {
  it("normalizes approval status safely defaulting to APPROVED", () => {
    expect(normalizeTrainerApprovalStatus("PENDING")).toBe("PENDING");
    expect(normalizeTrainerApprovalStatus("rejected")).toBe("REJECTED");
    expect(normalizeTrainerApprovalStatus("APPROVED")).toBe("APPROVED");
    expect(normalizeTrainerApprovalStatus(null)).toBe("APPROVED");
  });

  it("enforces admin approval for TRAINER role while allowing ADMIN", () => {
    expect(isTrainerApproved("ADMIN", "PENDING")).toBe(true);
    expect(isTrainerApproved("TRAINER", "APPROVED")).toBe(true);
    expect(isTrainerApproved("TRAINER", "PENDING")).toBe(false);
    expect(isTrainerApproved("TRAINER", "REJECTED")).toBe(false);
    expect(isTrainerApproved("STUDENT", "APPROVED")).toBe(false);
  });

  it("returns user-friendly status labels", () => {
    expect(getTrainerApprovalMeta("PENDING").label).toBe("Pending Admin Approval");
    expect(getTrainerApprovalMeta("REJECTED").label).toBe("Application Declined");
    expect(getTrainerApprovalMeta("APPROVED").label).toBe("Approved Trainer");
  });
});
