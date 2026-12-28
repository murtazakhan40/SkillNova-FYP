import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  ADMISSION_UPLOAD_DIR,
  canAccessAdmissionDocument,
  sanitizeAdmissionFileName,
} from "@/lib/admissions";

interface RouteProps {
  params: Promise<{
    applicationId: string;
    docType: string;
  }>;
}

export async function GET(_request: NextRequest, { params }: RouteProps) {
  const { applicationId, docType } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to access admission documents." },
      { status: 401 }
    );
  }

  if (docType !== "id" && docType !== "academic") {
    return NextResponse.json(
      { error: "Invalid document type." },
      { status: 400 }
    );
  }

  const application = await db.admissionApplication.findUnique({
    where: { id: applicationId },
    select: {
      id: true,
      userId: true,
      idDocumentUrl: true,
      idDocumentName: true,
      academicDocumentUrl: true,
      academicDocumentName: true,
    },
  });

  if (!application) {
    return NextResponse.json(
      { error: "Admission application not found." },
      { status: 404 }
    );
  }

  if (!canAccessAdmissionDocument(user, application)) {
    return NextResponse.json(
      { error: "Access Denied: You are not authorized to access this private document." },
      { status: 403 }
    );
  }

  const storedKey =
    docType === "id" ? application.idDocumentUrl : application.academicDocumentUrl;
  const originalName =
    docType === "id"
      ? application.idDocumentName
      : application.academicDocumentName;

  if (!storedKey) {
    return NextResponse.json(
      { error: "Requested document was not uploaded." },
      { status: 404 }
    );
  }

  try {
    const safeRelative = path.basename(storedKey);
    const fullFilePath = path.resolve(ADMISSION_UPLOAD_DIR, safeRelative);

    // Strict path traversal prevention
    if (!fullFilePath.startsWith(ADMISSION_UPLOAD_DIR + path.sep)) {
      return NextResponse.json(
        { error: "Access Denied: Invalid storage path." },
        { status: 403 }
      );
    }

    const fileBuffer = await fs.readFile(fullFilePath);
    const safeDownloadName = sanitizeAdmissionFileName(
      originalName || `admission-${docType}-document`
    );

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${safeDownloadName}"`,
        "Content-Length": fileBuffer.length.toString(),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
  } catch (error) {
    console.error("Private admission document download error:", error);
    return NextResponse.json(
      { error: "Unable to retrieve private document from storage." },
      { status: 500 }
    );
  }
}
