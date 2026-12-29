import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { IntermediateClassClient } from "@/components/school/IntermediateClassClient";
import { IntermediateGroupView } from "@/lib/intermediate-combinations";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 11 (1st Year) Groups & Subject Combinations | Shaheed Muhammad Wazir Academy",
  description:
    "Pre-Medical, Pre-Engineering, ICS, I.Com, and FA groups for Class 11 with compulsory subjects and interactive subject-combination selection.",
};

export default async function ClassElevenPage() {
  const [class11, groupRows] = await Promise.all([
    db.schoolClass.findUnique({
      where: { grade: 11 },
      include: {
        subjects: {
          where: { isActive: true },
          include: { studyGroup: { select: { code: true, name: true } } },
          orderBy: [{ order: "asc" }, { name: "asc" }],
        },
      },
    }),
    db.studyGroup.findMany({
      where: { level: "INTERMEDIATE", isActive: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
  ]);

  const allSubjects = class11?.subjects || [];
  const compulsorySubjects = allSubjects
    .filter((s) => s.isCompulsory || !s.studyGroup)
    .map((s) => ({ id: s.id, name: s.name }));

  const groups: IntermediateGroupView[] = groupRows.map((g) => ({
    code: g.code,
    name: g.name,
    description: g.description,
    electives: allSubjects
      .filter((s) => s.studyGroup?.code === g.code)
      .map((s) => ({ id: s.id, name: s.name, code: s.code })),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 11 (1st Year) Subject Combinations
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Choose from Pre-Medical, Pre-Engineering, ICS, I.Com, or FA with compulsory subjects and save your subject combination.
          </p>
        </div>

        <IntermediateClassClient
          grade={11}
          compulsorySubjects={compulsorySubjects}
          groups={groups}
        />
      </main>
      <Footer />
    </div>
  );
}
