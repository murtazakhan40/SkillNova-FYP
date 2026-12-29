import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  ClassSevenProjectsClient,
  ProjectSubmissionView,
} from "@/components/school/ClassSevenProjectsClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 7 Subjects & Project Uploads | Shaheed Muhammad Wazir Academy",
  description:
    "Class 7 subjects (matching Class 6) with private project uploads and teacher feedback.",
};

export default async function ClassSevenPage() {
  const user = await getCurrentUser();
  let submissions: ProjectSubmissionView[] = [];

  if (user) {
    const isStaff = user.role === "ADMIN" || user.role === "TRAINER";
    const rows = await db.schoolProjectSubmission.findMany({
      where: isStaff ? { classGrade: 7 } : { classGrade: 7, studentId: user.id },
      include: {
        student: { select: { name: true } },
        reviewer: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    submissions = rows.map((r) => ({
      id: r.id,
      studentName: r.student.name,
      subjectName: r.subjectName,
      title: r.title,
      description: r.description,
      fileName: r.fileName,
      fileSize: r.fileSize,
      status: r.status,
      teacherFeedback: r.teacherFeedback,
      score: r.score,
      reviewerName: r.reviewer?.name || null,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 7 Subjects &amp; Project Uploads
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Same subjects as Class 6 (with Arabic or Pashto options), plus private project uploads with teacher feedback and scoring.
          </p>
        </div>

        <ClassSevenProjectsClient userRole={user?.role || null} submissions={submissions} />
      </main>
      <Footer />
    </div>
  );
}
