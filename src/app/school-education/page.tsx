import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SCHOOL_LEVELS, getSchoolLevelMeta } from "@/lib/school-education";
import { GraduationCap, BookOpen, Building2, ArrowRight, Layers } from "lucide-react";

export const metadata: Metadata = {
  title: "School Education (Class 1–12) | Shaheed Muhammad Wazir Academy",
  description:
    "Pakistani school education from Class 1 to 12 covering Primary, Middle, Matric (Science & Arts), and Intermediate (Pre-Medical, Pre-Engineering, ICS, I.Com, FA).",
};

export const dynamic = "force-dynamic";

export default async function SchoolEducationPage() {
  const [boards, classes, groups] = await Promise.all([
    db.educationBoard.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    db.schoolClass.findMany({
      where: { isActive: true },
      include: {
        subjects: {
          where: { isActive: true },
          include: { studyGroup: { select: { name: true } } },
          orderBy: [{ order: "asc" }, { name: "asc" }],
        },
      },
      orderBy: [{ grade: "asc" }],
    }),
    db.studyGroup.findMany({
      where: { isActive: true },
      orderBy: [{ level: "asc" }, { order: "asc" }],
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col liquid-mesh-bg">
      <Navbar />

      {/* Hero */}
      <section className="bg-[#0B1B3A] text-white py-14 sm:py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-white/10 border border-white/20 text-[#5EEAD4]">
            <GraduationCap className="w-4 h-4 text-[#FF6B5E]" />
            <span>Pakistani Curriculum • Class 1 to 12</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight">
            School Education (Class 1–12)
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Explore Primary (1–5), Middle (6–8), Matric (9–10), and Intermediate (11–12) classes, study groups, examination boards, and subjects—all dynamically managed by Shaheed Muhammad Wazir Academy administration.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link href="/school-education/class-1" className="btn-primary">
              <span>Class 1 Picture &amp; Audio Lessons</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-2" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 2 Activities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-3" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 3 Reading</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-4" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 4 Math</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-5" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 5 Revision</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-6" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 6 Planner</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-7" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 7 Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-8" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 8 Mock Exams</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-9" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 9 Matric</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-10" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 10 &amp; Past Papers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-11" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 11 Inter</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/school-education/class-12" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Class 12 Prep</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/register" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Apply Now</span>
            </Link>
            <Link href="/courses" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-bold text-white transition-colors">
              <span>Browse Skill Courses</span>
            </Link>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-14">
        {/* Examination Boards */}
        {boards.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#FF6B5E]" />
              <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#0B1B3A]">
                Supported Examination Boards ({boards.length})
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {boards.map((b) => (
                <div key={b.id} className="glass-card px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-[#0B1B3A]">
                  <span>{b.name}</span>
                  <span className="text-[10px] font-semibold text-slate-500">({b.province})</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Levels & Classes */}
        {SCHOOL_LEVELS.map((level) => {
          const levelMeta = getSchoolLevelMeta(level);
          const levelClasses = classes.filter((c) => c.level === level);
          const levelGroups = groups.filter((g) => g.level === level);
          if (levelClasses.length === 0) return null;

          return (
            <section key={level} className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${levelMeta.badgeClass}`}>
                    {levelMeta.range}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-[#0B1B3A] mt-2">
                    {levelMeta.label}
                  </h2>
                </div>
              </div>

              {/* Study Groups for Matric & Intermediate */}
              {levelGroups.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {levelGroups.map((g) => (
                    <div key={g.id} className="glass-card p-5 space-y-1.5">
                      <div className="flex items-center gap-2 text-[#FF6B5E] text-xs font-bold">
                        <Layers className="w-4 h-4" />
                        <span>Study Group</span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#0B1B3A]">{g.name}</h3>
                      {g.description && (
                        <p className="text-xs text-slate-600 leading-relaxed">{g.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Class Cards with Real Subjects */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {levelClasses.map((cls) => (
                  <div key={cls.id} className="glass-card p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#0B1B3A]">{cls.name}</h3>
                      <span className="text-[11px] font-bold text-slate-500">
                        {cls.subjects.length} subjects
                      </span>
                    </div>
                    {cls.subjects.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {cls.subjects.map((sub) => (
                          <span
                            key={sub.id}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                              sub.isCompulsory
                                ? "bg-white text-[#0B1B3A] border-slate-200"
                                : "bg-orange-50 text-[#0F766E] border-orange-200/80"
                            }`}
                          >
                            <BookOpen className="w-3 h-3 shrink-0" />
                            <span>{sub.name}</span>
                            {sub.studyGroup && (
                              <span className="text-[10px] opacity-75">({sub.studyGroup.name})</span>
                            )}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No subjects assigned yet.</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </main>

      <Footer />
    </div>
  );
}
