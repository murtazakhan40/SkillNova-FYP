import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClassFourClient } from "@/components/school/ClassFourClient";
import {
  CLASS4_SUBJECT_ORDER,
  ClassFourSubjectSummary,
  MathProblemItem,
} from "@/lib/class4-math";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 4 Subjects & Step-by-Step Math Practice | Shaheed Muhammad Wazir Academy",
  description:
    "Class 4 learning for English, Urdu, Math, General Science, Social Studies, Islamiat, and Nazra Quran with interactive step-by-step math practice.",
};

export default async function ClassFourPage() {
  const class4 = await db.schoolClass.findUnique({
    where: { grade: 4 },
    include: {
      subjects: {
        where: { isActive: true },
        include: {
          mathPracticeProblems: {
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

  const subjects: ClassFourSubjectSummary[] = (class4?.subjects || [])
    .filter((s) => orderIndex.has(s.name))
    .sort((a, b) => (orderIndex.get(a.name) ?? 99) - (orderIndex.get(b.name) ?? 99))
    .map((s) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      description: s.description,
    }));

  const problems: MathProblemItem[] = (class4?.subjects || [])
    .flatMap((s) => s.mathPracticeProblems)
    .sort((a, b) => a.order - b.order)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      topic: p.topic,
      title: p.title,
      question: p.question,
      stepsJson: p.stepsJson,
      answer: p.answer,
      answerHint: p.answerHint,
      difficulty: p.difficulty,
      order: p.order,
    }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 4 Learning &amp; Step-by-Step Math
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            English, Urdu, Math, General Science, Social Studies, Islamiat, and Nazra Quran — with guided step-by-step math practice.
          </p>
        </div>

        <ClassFourClient subjects={subjects} problems={problems} />
      </main>
      <Footer />
    </div>
  );
}
