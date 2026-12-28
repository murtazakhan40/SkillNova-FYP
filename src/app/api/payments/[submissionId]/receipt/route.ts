import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { RECEIPT_UPLOAD_DIR, canAccessPaymentReceipt } from "@/lib/manual-payments";
import { sanitizeAdmissionFileName } from "@/lib/admissions";

interface RouteProps {
  params: Promise<{
    submissionId: string;
  }>;
}

export async function GET(_request: NextRequest, { params }: RouteProps) {
  const { submissionId } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to access payment receipts." },
      { status: 401 }
    );
  }

  const submission = await db.manualPayment.findUnique({
    where: { id: submissionId },
    select: {
      id: true,
      userId: true,
      receiptKey: true,
      receiptName: true,
    },
  });

  if (!submission) {
    return NextResponse.json(
      { error: "Payment receipt not found." },
      { status: 404 }
    );
  }

  if (!canAccessPaymentReceipt(user, submission)) {
    return NextResponse.json(
      { error: "Access Denied: You are not authorized to view this receipt." },
      { status: 403 }
    );
  }

  try {
    const safeKey = path.basename(submission.receiptKey);
    const fullPath = path.resolve(RECEIPT_UPLOAD_DIR, safeKey);

    if (!fullPath.startsWith(RECEIPT_UPLOAD_DIR + path.sep)) {
      return NextResponse.json(
        { error: "Access Denied: Invalid file path." },
        { status: 403 }
      );
    }

    const buffer = await fs.readFile(fullPath);
    const safeName = sanitizeAdmissionFileName(submission.receiptName || "payment-receipt");

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${safeName}"`,
        "Content-Length": buffer.length.toString(),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
  } catch (err) {
    console.error("Payment receipt download error:", err);
    return NextResponse.json(
      { error: "Unable to retrieve payment receipt." },
      { status: 500 }
    );
  }
}
