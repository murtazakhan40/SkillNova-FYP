import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClassOnePictureLessonsClient } from "@/components/school/ClassOnePictureLessonsClient";
import { CLASS1_SUBJECT_ORDER, ClassOneSubjectItem } from "@/lib/class1-lessons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 1 Picture & Audio Lessons | Shaheed Muhammad Wazir Academy",
  description:
    "Interactive picture-based lessons with audio for Class 1: English, Urdu, Math, General Knowledge, Islamiat, and Nazra Quran.",
};

export default async function ClassOneLessonsPage() {
  const class1 = await db.schoolClass.findUnique({
    where: { grade: 1 },
    include: {
      subjects: {
        where: { isActive: true },
        include: {
          pictureLessons: {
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

  const subjects: ClassOneSubjectItem[] = (class1?.subjects || [])
    .filter((s) => orderIndex.has(s.name) || s.pictureLessons.length > 0)
    .sort((a, b) => {
      const ia = orderIndex.get(a.name) ?? 99;
      const ib = orderIndex.get(b.name) ?? 99;
      return ia - ib || a.order - b.order;
    })
    .map((s) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      description: s.description,
      lessons: s.pictureLessons.map((l) => ({
        id: l.id,
        slug: l.slug,
        title: l.title,
        titleNative: l.titleNative,
        description: l.description,
        visualEmoji: l.visualEmoji,
        imageUrl: l.imageUrl,
        audioText: l.audioText,
        audioUrl: l.audioUrl,
        language: l.language,
        cardTheme: l.cardTheme,
        order: l.order,
      })),
    }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 1 Picture &amp; Audio Lessons
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Learn English, Urdu, Math, General Knowledge, Islamiat, and Nazra Quran with bright pictures and spoken audio.
          </p>
        </div>

        <ClassOnePictureLessonsClient subjects={subjects} />
      </main>
      <Footer />
    </div>
  );
}
