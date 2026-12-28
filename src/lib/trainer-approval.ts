export type TrainerApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export function normalizeTrainerApprovalStatus(
  raw: string | null | undefined
): TrainerApprovalStatus {
  const upper = (raw || "").trim().toUpperCase();
  if (upper === "PENDING" || upper === "REJECTED") {
    return upper;
  }
  return "APPROVED";
}

export function isTrainerApproved(
  role: string | null | undefined,
  approvalStatus: string | null | undefined
): boolean {
  if ((role || "").toUpperCase() === "ADMIN") return true;
  if ((role || "").toUpperCase() !== "TRAINER") return false;
  return normalizeTrainerApprovalStatus(approvalStatus) === "APPROVED";
}

export function getTrainerApprovalMeta(status: string | null | undefined) {
  const normalized = normalizeTrainerApprovalStatus(status);
  switch (normalized) {
    case "PENDING":
      return {
        label: "Pending Admin Approval",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
    case "REJECTED":
      return {
        label: "Application Declined",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      };
    default:
      return {
        label: "Approved Trainer",
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
  }
}
