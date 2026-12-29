import React from "react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { IntermediateClassClient } from "@/components/school/IntermediateClassClient";
import { ClassTwelvePrepClient } from "@/components/school/ClassTwelvePrepClient";
import { IntermediateGroupView } from "@/lib/intermediate-combinations";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Class 12 (2nd Year) Board Exam Prep & Entry Tests | Shaheed Muhammad Wazir Academy",
  description:
    "Class 12 continuation of Pre-Medical, Pre-Engineering, ICS, I.Com, and FA groups with board exam countdown, revision plan, and university entry test guidance.",
};

export default async function ClassTwelvePage() {
  const [class12, groupRows] = await Promise.all([
    db.schoolClass.findUnique({
      where: { grade: 12 },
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

  const allSubjects = class12?.subjects || [];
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
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Class 12 (2nd Year) Board Prep &amp; Entry Tests
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">
            Continue your Class 11 group with a live board exam countdown, structured revision plan, and university entry test guidance.
          </p>
        </div>

        <IntermediateClassClient
          grade={12}
          compulsorySubjects={compulsorySubjects}
          groups={groups}
          extraBanner={<ClassTwelvePrepClient />}
        />
      </main>
      <Footer />
    </div>
  );
}
