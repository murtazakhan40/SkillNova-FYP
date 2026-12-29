import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { sanitizeProjectDisplayName } from "@/lib/class7-projects";

const PROJECTS_ROOT = path.resolve(process.cwd(), "private_uploads", "school_projects");

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const submission = await db.schoolProjectSubmission.findUnique({
    where: { id },
  });
  if (!submission) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Strict RBAC: owner student, approved trainer, or admin
  const isOwner = submission.studentId === user.id;
  const isStaff = user.role === "ADMIN" || user.role === "TRAINER";
  if (!isOwner && !isStaff) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const safeStored = path.basename(submission.fileUrl);
  const fullPath = path.resolve(PROJECTS_ROOT, safeStored);
  if (!fullPath.startsWith(PROJECTS_ROOT + path.sep) || !fs.existsSync(fullPath)) {
    return NextResponse.json({ error: "File unavailable" }, { status: 404 });
  }

  const buffer = fs.readFileSync(fullPath);
  const downloadName = sanitizeProjectDisplayName(submission.fileName);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": submission.fileMime || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${downloadName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
