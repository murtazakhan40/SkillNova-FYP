import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClassThreeReadingClient } from "@/components/school/ClassThreeReadingClient";
import { CLASS1_SUBJECT_ORDER } from "@/lib/class1-lessons";
import { ClassThreeSubjectItem } from "@/lib/class3-reading";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 3 Reading Practice & Word List | Shaheed Muhammad Wazir Academy",
  description:
    "Reading practice passages with audio and interactive vocabulary word lists for Class 3: English, Urdu, Math, General Knowledge, Islamiat, and Nazra Quran.",
};

export default async function ClassThreeReadingPage() {
  const class3 = await db.schoolClass.findUnique({
    where: { grade: 3 },
    include: {
      subjects: {
        where: { isActive: true },
        include: {
          readingPassages: {
            where: { isActive: true },
            orderBy: [{ order: "asc" }, { createdAt: "asc" }],
          },
        },
      },
    },
  });

  const orderIndex = new Map<string, number>(
    CLASS1_SUBJECT_ORDER.map((name, idx) => [name, idx])
  );

  const subjects: ClassThreeSubjectItem[] = (class3?.subjects || [])
    .filter((s) => orderIndex.has(s.name) || s.readingPassages.length > 0)
    .sort((a, b) => {
      const ia = orderIndex.get(a.name) ?? 99;
      const ib = orderIndex.get(b.name) ?? 99;
      return ia - ib || a.order - b.order;
    })
    .map((s) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      passages: s.readingPassages.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        passageText: p.passageText,
        wordListJson: p.wordListJson,
        language: p.language,
        difficulty: p.difficulty,
        emoji: p.emoji,
        order: p.order,
      })),
    }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 3 Reading Practice &amp; Word List
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Read short passages aloud and practice new words for English, Urdu, Math, General Knowledge, Islamiat, and Nazra Quran.
          </p>
        </div>

        <ClassThreeReadingClient subjects={subjects} />
      </main>
      <Footer />
    </div>
  );
}
