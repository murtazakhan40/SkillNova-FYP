"use server";

import { revalidatePath } from "next/cache";
import { requireAuth, requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { SafetyReportSchema, sanitizeLocalPageUrl } from "@/lib/safety";
import { createNotification } from "@/lib/notifications";

export async function submitSafetyReportAction(formData: FormData) {
  const user = await requireAuth();

  const parsed = SafetyReportSchema.safeParse({
    category: formData.get("category")?.toString() || "OTHER",
    description: formData.get("description")?.toString() || "",
    pageUrl: formData.get("pageUrl")?.toString() || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Please describe your concern.",
    };
  }

  const report = await db.safetyReport.create({
    data: {
      reporterId: user.id,
      category: parsed.data.category,
      description: parsed.data.description,
      pageUrl: sanitizeLocalPageUrl(parsed.data.pageUrl),
      status: "OPEN",
    },
  });

  const admins = await db.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true },
  });

  await Promise.all(
    admins.map((admin) =>
      createNotification(admin.id, {
        type: "SYSTEM",
        title: "New Safety Report Submitted",
        message: `A user reported a ${parsed.data.category.replace(/_/g, " ").toLowerCase()} concern. Please review immediately.`,
        link: "/dashboard/admin/safety",
      })
    )
  );

  await db.auditLog.create({
    data: {
      action: "SAFETY_REPORT_SUBMITTED",
      entity: "SafetyReport",
      entityId: report.id,
      userId: user.id,
      details: JSON.stringify({ category: report.category }),
    },
  });

  revalidatePath("/dashboard/admin/safety");
  return { success: true };
}

export async function resolveSafetyReportAction(reportId: string) {
  await requireRole(["ADMIN"]);
  await db.safetyReport.update({
    where: { id: reportId },
    data: { status: "RESOLVED", resolvedAt: new Date() },
  });
  revalidatePath("/dashboard/admin/safety");
}

export async function moderateDiscussionAction(
  discussionId: string,
  action: "DISMISS" | "DELETE"
) {
  await requireRole(["ADMIN"]);
  if (action === "DELETE") {
    await db.lessonDiscussion.delete({ where: { id: discussionId } });
  } else {
    await db.lessonDiscussion.update({
      where: { id: discussionId },
      data: { reported: false },
    });
  }
  revalidatePath("/dashboard/admin/safety");
}
