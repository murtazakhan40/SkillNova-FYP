import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  SCHOOL_ADMISSION_UPLOAD_DIR,
  canAccessSchoolAdmissionDocument,
} from "@/lib/school-admissions";
import { sanitizeAdmissionFileName } from "@/lib/admissions";

interface RouteProps {
  params: Promise<{
    id: string;
    docType: string;
  }>;
}

export async function GET(_request: NextRequest, { params }: RouteProps) {
  const { id, docType } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (docType !== "id" && docType !== "result") {
    return NextResponse.json({ error: "Invalid document type." }, { status: 400 });
  }

  const admission = await db.schoolAdmission.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      idDocumentKey: true,
      idDocumentName: true,
      resultDocumentKey: true,
      resultDocumentName: true,
    },
  });

  if (!admission) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }
  if (!canAccessSchoolAdmissionDocument(user, admission)) {
    return NextResponse.json({ error: "Access Denied." }, { status: 403 });
  }

  const key = docType === "id" ? admission.idDocumentKey : admission.resultDocumentKey;
  const name = docType === "id" ? admission.idDocumentName : admission.resultDocumentName;

  if (!key) {
    return NextResponse.json({ error: "Document not uploaded." }, { status: 404 });
  }

  try {
    const safeKey = path.basename(key);
    const fullPath = path.resolve(SCHOOL_ADMISSION_UPLOAD_DIR, safeKey);
    if (!fullPath.startsWith(SCHOOL_ADMISSION_UPLOAD_DIR + path.sep)) {
      return NextResponse.json({ error: "Invalid path." }, { status: 403 });
    }
    const buf = await fs.readFile(fullPath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${sanitizeAdmissionFileName(name || "document")}"`,
        "Content-Length": buf.length.toString(),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
  } catch (err) {
    console.error("School admission document download error:", err);
    return NextResponse.json({ error: "Unable to read document." }, { status: 500 });
  }
}
