import React from "react";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAdminNotifications } from "@/lib/notifications";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { formatDate } from "@/lib/utils";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const admin = await requireRole(["ADMIN"]);
  const [logs, notifications] = await Promise.all([
    db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    getAdminNotifications(),
  ]);

  return (
    <DashboardShell user={admin} notifications={notifications}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3D] flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-[#FF6B00]" />
            <span>Admin Audit Logs</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Immutable security trail of approvals, fee verifications, role changes, 2FA events, and logins. No passwords or secrets stored.
          </p>
        </div>

        <div className="glass-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-[#0B1B3D]">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{log.entity}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-600 max-w-md truncate">
                    {log.details || "-"}
                  </td>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {formatDate(log.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
