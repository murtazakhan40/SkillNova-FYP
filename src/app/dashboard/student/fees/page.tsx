import React from "react";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStudentNotifications } from "@/lib/notifications";
import { getPaymentAccounts } from "@/lib/manual-payments";
import { isFeeOverdue } from "@/lib/school-fees";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { StudentFeesClient } from "@/components/school/StudentFeesClient";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentFeesPage() {
  const user = await requireAuth();
  const [invoices, notifications] = await Promise.all([
    db.feeInvoice.findMany({
      where: { studentEmail: user.email },
      orderBy: { createdAt: "desc" },
    }),
    getStudentNotifications(user.id),
  ]);

  return (
    <DashboardShell user={user} notifications={notifications}>
      <div className="space-y-6 max-w-5xl mx-auto">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D]">
            Monthly Fees &amp; History
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            View monthly fee invoices, discounts, due reminders, and upload JazzCash / Easypaisa / Bank receipts.
          </p>
        </div>

        <StudentFeesClient
          accounts={getPaymentAccounts()}
          invoices={invoices.map((i) => ({
            id: i.id,
            invoiceNumber: i.invoiceNumber,
            className: i.className,
            billingMonth: i.billingMonth,
            baseAmount: i.baseAmount,
            discountAmount: i.discountAmount,
            discountReason: i.discountReason,
            netAmount: i.netAmount,
            dueDateLabel: formatDate(i.dueDate),
            isOverdue: isFeeOverdue(i.dueDate, i.status),
            status: i.status,
            method: i.method,
            transactionId: i.transactionId,
            hasReceipt: Boolean(i.receiptKey),
            adminNote: i.adminNote,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
