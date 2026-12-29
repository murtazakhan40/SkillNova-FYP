import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MatricClassClient } from "@/components/school/MatricClassClient";
import { ChapterQuestionItem, MatricSubjectView } from "@/lib/chapter-questions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 9 (Matric Part-I) Science & Arts | Shaheed Muhammad Wazir Academy",
  description:
    "Class 9 compulsory subjects, Science (Biology or Computer Science), admin-managed Arts electives, and chapter-wise MCQs & short questions.",
};

export default async function ClassNinePage() {
  const class9 = await db.schoolClass.findUnique({
    where: { grade: 9 },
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
  });

  const subjects: MatricSubjectView[] = (class9?.subjects || []).map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    isCompulsory: s.isCompulsory,
    groupName: s.studyGroup?.name || "Compulsory",
    mcqCount: s.chapterQuestions.filter((q) => q.type === "MCQ").length,
    shortCount: s.chapterQuestions.filter((q) => q.type === "SHORT").length,
  }));

  const questions: ChapterQuestionItem[] = (class9?.subjects || []).flatMap((s) =>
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 9 (Matric Part-I)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Science (Biology or Computer Science) and Arts with admin-managed electives, plus chapter-wise MCQs and short questions.
          </p>
        </div>

        <MatricClassClient grade={9} subjects={subjects} questions={questions} />
      </main>
      <Footer />
    </div>
  );
}
