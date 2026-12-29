import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AdminSchoolFeesClient } from "@/components/school/AdminSchoolFeesClient";

export const dynamic = "force-dynamic";

export default async function AdminSchoolFeesPage() {
  const admin = await requireRole(["ADMIN"]);
  const [classes, structures, invoices, notifications] = await Promise.all([
    db.schoolClass.findMany({ orderBy: [{ grade: "asc" }], select: { id: true, name: true } }),
    db.classFeeStructure.findMany({ orderBy: { className: "asc" } }),
    db.feeInvoice.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    getAdminNotifications(),
  ]);

  return (
    <DashboardShell user={admin} notifications={notifications}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A]">
            Monthly School Fees &amp; Discounts
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Set class fees, issue discounted invoices, and verify JazzCash / Easypaisa / Bank receipts.
          </p>
        </div>
        <AdminSchoolFeesClient
          classes={classes}
          structures={structures.map((s) => ({
            classId: s.classId,
            className: s.className,
            monthlyFee: s.monthlyFee,
            dueDayOfMonth: s.dueDayOfMonth,
          }))}
          invoices={invoices.map((i) => ({
            id: i.id,
            invoiceNumber: i.invoiceNumber,
            studentName: i.studentName,
            studentEmail: i.studentEmail,
            className: i.className,
            billingMonth: i.billingMonth,
            baseAmount: i.baseAmount,
            discountAmount: i.discountAmount,
            netAmount: i.netAmount,
            status: i.status,
            transactionId: i.transactionId,
            hasReceipt: Boolean(i.receiptKey),
          }))}
        />
      </div>
    </DashboardShell>
  );
}
