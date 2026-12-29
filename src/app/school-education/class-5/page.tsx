import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClassFiveClient } from "@/components/school/ClassFiveClient";
import { CLASS4_SUBJECT_ORDER, ClassFourSubjectSummary } from "@/lib/class4-math";
import { RevisionQuestionItem } from "@/lib/class5-revision";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 5 Revision Tests & Weak-Topic Report | Shaheed Muhammad Wazir Academy",
  description:
    "Full-syllabus revision tests and instant weak-topic reports for Class 5 across English, Urdu, Math, General Science, Social Studies, Islamiat, and Nazra Quran.",
};

export default async function ClassFivePage() {
  const class5 = await db.schoolClass.findUnique({
    where: { grade: 5 },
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

  const orderIndex = new Map<string, number>(
    CLASS4_SUBJECT_ORDER.map((name, idx) => [name, idx])
  );

  const orderedSubjects = (class5?.subjects || [])
    .filter((s) => orderIndex.has(s.name))
    .sort((a, b) => (orderIndex.get(a.name) ?? 99) - (orderIndex.get(b.name) ?? 99));

  const subjects: ClassFourSubjectSummary[] = orderedSubjects.map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    description: s.description,
  }));

  const questions: RevisionQuestionItem[] = orderedSubjects.flatMap((s) =>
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
            Class 5 Full-Syllabus Revision Tests
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Test yourself across all 7 subjects and get an instant Weak-Topic Report so you know exactly what to revise next.
          </p>
        </div>

        <ClassFiveClient subjects={subjects} questions={questions} />
      </main>
      <Footer />
    </div>
  );
}
