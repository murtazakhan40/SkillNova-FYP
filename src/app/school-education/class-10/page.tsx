import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MatricClassClient } from "@/components/school/MatricClassClient";
import { PastPapersSectionClient } from "@/components/school/PastPapersSectionClient";
import { ChapterQuestionItem, MatricSubjectView } from "@/lib/chapter-questions";
import { PastPaperView } from "@/lib/past-papers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 10 (Matric Part-II) Subjects & Past Papers | Shaheed Muhammad Wazir Academy",
  description:
    "Class 10 Science and Arts subjects managed from the Admin panel, plus permission-verified past papers and original model papers.",
};

export default async function ClassTenPage() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "ADMIN";

  const [class10, paperRows] = await Promise.all([
    db.schoolClass.findUnique({
      where: { grade: 10 },
      include: {
        subjects: {
          where: { isActive: true },
          include: {
            studyGroup: { select: { name: true } },
            chapterQuestions: {
              where: { isActive: true },
              orderBy: [{ chapterNumber: "asc" }, { order: "asc" }],
            },
          },
          orderBy: [{ order: "asc" }, { name: "asc" }],
        },
      },
    }),
    db.pastPaper.findMany({
      where: { classGrade: 10, isActive: true, permissionConfirmed: true },
      include: { subject: { select: { name: true } } },
      orderBy: [{ year: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  const subjects: MatricSubjectView[] = (class10?.subjects || []).map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    isCompulsory: s.isCompulsory,
    groupName: s.studyGroup?.name || "Compulsory",
    mcqCount: s.chapterQuestions.filter((q) => q.type === "MCQ").length,
    shortCount: s.chapterQuestions.filter((q) => q.type === "SHORT").length,
  }));

  const questions: ChapterQuestionItem[] = (class10?.subjects || []).flatMap((s) =>
    s.chapterQuestions.map((q) => ({
      id: q.id,
      slug: q.slug,
      subjectId: s.id,
      subjectName: s.name,
      groupName: s.studyGroup?.name || "Compulsory",
      chapterNumber: q.chapterNumber,
      chapterTitle: q.chapterTitle,
      type: q.type === "SHORT" ? "SHORT" : "MCQ",
      question: q.question,
      optionsJson: q.optionsJson,
      correctIndex: q.correctIndex,
      modelAnswer: q.modelAnswer,
      marks: q.marks,
      language: q.language,
      order: q.order,
    }))
  );

  const papers: PastPaperView[] = paperRows.map((p) => ({
    id: p.id,
    subjectId: p.subjectId,
    subjectName: p.subject.name,
    classGrade: p.classGrade,
    boardName: p.boardName,
    year: p.year,
    title: p.title,
    fileUrl: p.fileUrl,
    fileName: p.fileName,
    permissionConfirmed: p.permissionConfirmed,
    permissionSource: p.permissionSource,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 10 (Matric Part-II)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Dynamic Science and Arts subjects managed from the Admin panel, plus permission-verified past papers and original model papers.
          </p>
        </div>

        <MatricClassClient grade={10} subjects={subjects} questions={questions} />

        <PastPapersSectionClient
          classGrade={10}
          isAdmin={isAdmin}
          subjectOptions={subjects.map((s) => ({ id: s.id, name: s.name }))}
          papers={papers}
        />
      </main>
      <Footer />
    </div>
  );
}
