import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ClassTwoActivitiesClient } from "@/components/school/ClassTwoActivitiesClient";
import { CLASS1_SUBJECT_ORDER } from "@/lib/class1-lessons";
import { ClassTwoSubjectItem } from "@/lib/class2-activities";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 2 Matching & Tap-the-Answer Activities | Shaheed Muhammad Wazir Academy",
  description:
    "Fun matching pairs and tap-the-answer learning games for Class 2 across English, Urdu, Math, General Knowledge, Islamiat, and Nazra Quran.",
};

export default async function ClassTwoActivitiesPage() {
  const class2 = await db.schoolClass.findUnique({
    where: { grade: 2 },
    include: {
      subjects: {
        where: { isActive: true },
        include: {
          activities: {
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

  const subjects: ClassTwoSubjectItem[] = (class2?.subjects || [])
    .filter((s) => orderIndex.has(s.name) || s.activities.length > 0)
    .sort((a, b) => {
      const ia = orderIndex.get(a.name) ?? 99;
      const ib = orderIndex.get(b.name) ?? 99;
      return ia - ib || a.order - b.order;
    })
    .map((s) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      activities: s.activities.map((act) => ({
        id: act.id,
        slug: act.slug,
        type: act.type === "MATCHING" ? "MATCHING" : "TAP_ANSWER",
        title: act.title,
        prompt: act.prompt,
        language: act.language,
        payloadJson: act.payloadJson,
        order: act.order,
      })),
    }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 2 Interactive Activities
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Play matching pairs and tap-the-answer games for English, Urdu, Math, General Knowledge, Islamiat, and Nazra Quran.
          </p>
        </div>

        <ClassTwoActivitiesClient subjects={subjects} />
      </main>
      <Footer />
    </div>
  );
}
