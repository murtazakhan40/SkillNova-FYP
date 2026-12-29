import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClassEightMockClient } from "@/components/school/ClassEightMockClient";
import { RevisionQuestionItem } from "@/lib/class5-revision";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 8 Exam Preparation & Timed Mock Tests | Shaheed Muhammad Wazir Academy",
  description:
    "Class 8 subjects (matching Class 6) with timed mock exams, auto-submit countdown timer, Pakistani board grading, and answer explanations.",
};

export default async function ClassEightPage() {
  const class8 = await db.schoolClass.findUnique({
    where: { grade: 8 },
    include: {
      subjects: {
        where: { isActive: true },
        include: {
          revisionTestQuestions: {
            where: { isActive: true },
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          },
        },
      },
    },
  });

  const questions: RevisionQuestionItem[] = (class8?.subjects || []).flatMap((s) =>
    s.revisionTestQuestions.map((q) => ({
      id: q.id,
      slug: q.slug,
      subjectId: s.id,
      subjectName: s.name,
      topic: q.topic,
      question: q.question,
      optionsJson: q.optionsJson,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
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
            Class 8 Exam Prep &amp; Timed Mock Tests
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Same subjects as Class 6 (with Arabic or Pashto options), plus timed mock exams with automatic grading and detailed review.
          </p>
        </div>

        <ClassEightMockClient questions={questions} />
      </main>
      <Footer />
    </div>
  );
}
