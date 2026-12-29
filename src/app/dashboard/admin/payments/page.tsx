import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  AdminPaymentVerificationClient,
  AdminPaymentItem,
} from "@/components/checkout/AdminPaymentVerificationClient";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const admin = await requireRole(["ADMIN"]);

  const [submissions, notifications] = await Promise.all([
    db.manualPayment.findMany({
      include: {
        user: { select: { name: true, email: true } },
        order: {
          select: {
            orderNumber: true,
            course: { select: { title: true } },
          },
        },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    getAdminNotifications(),
  ]);

  const items: AdminPaymentItem[] = submissions.map((s) => ({
    id: s.id,
    orderNumber: s.order.orderNumber,
    method: s.method,
    transactionId: s.transactionId,
    senderName: s.senderName,
    senderAccount: s.senderAccount,
    amount: s.amount,
    status: s.status,
    adminNote: s.adminNote,
    createdAtLabel: formatDate(s.createdAt),
    reviewedAtLabel: s.reviewedAt ? formatDate(s.reviewedAt) : null,
    studentName: s.user.name,
    studentEmail: s.user.email,
    courseTitle: s.order.course.title,
  }));

  return (
    <DashboardShell user={admin} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] tracking-tight">
            Payment Verification Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Review JazzCash, Easypaisa, and Bank Transfer receipts. Duplicate TIDs are automatically blocked.
          </p>
        </div>

        <AdminPaymentVerificationClient payments={items} />
      </div>
    </DashboardShell>
  );
}
