import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { SCHOOL_FEE_UPLOAD_DIR } from "@/lib/school-fees";
import { sanitizeAdmissionFileName } from "@/lib/admissions";

interface RouteProps {
  params: Promise<{ invoiceId: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteProps) {
  const { invoiceId } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const invoice = await db.feeInvoice.findUnique({
    where: { id: invoiceId },
    select: { id: true, studentEmail: true, receiptKey: true, receiptName: true },
  });
  if (!invoice || !invoice.receiptKey) {
    return NextResponse.json({ error: "Receipt not found." }, { status: 404 });
  }

  const isOwner = invoice.studentEmail.toLowerCase() === user.email.toLowerCase();
  if (user.role !== "ADMIN" && !isOwner) {
    return NextResponse.json({ error: "Access Denied." }, { status: 403 });
  }

  try {
    const safeKey = path.basename(invoice.receiptKey);
    const fullPath = path.resolve(SCHOOL_FEE_UPLOAD_DIR, safeKey);
    if (!fullPath.startsWith(SCHOOL_FEE_UPLOAD_DIR + path.sep)) {
      return NextResponse.json({ error: "Invalid path." }, { status: 403 });
    }
    const buf = await fs.readFile(fullPath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${sanitizeAdmissionFileName(invoice.receiptName || "fee-receipt")}"`,
        "Content-Length": buf.length.toString(),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to read receipt." }, { status: 500 });
  }
}
