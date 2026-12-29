import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseCard } from "@/components/course/CourseCard";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import {
  CourseLearningType,
  LEARNING_TYPE_META,
} from "@/lib/course-types";
import {
  Radio,
  PlayCircle,
  Wrench,
  ArrowRight,
  CheckCircle2,
  BookOpen,
} from "lucide-react";

interface CourseTypePageProps {
  learningType: CourseLearningType;
  headline: string;
  highlights: string[];
  accentGradient: string;
}

export async function CourseTypePage({
  learningType,
  headline,
  highlights,
  accentGradient,
}: CourseTypePageProps) {
  const meta = LEARNING_TYPE_META[learningType];

  const courses = await db.course.findMany({
    where: {
      published: true,
      learningType,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      subtitle: true,
      price: true,
      level: true,
      learningType: true,
      thumbnail: true,
      category: { select: { name: true, slug: true } },
      instructor: { select: { name: true, avatar: true } },
      sections: {
        select: { lessons: { select: { id: true } } },
      },
      reviews: { select: { rating: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const Icon =
    learningType === "ONLINE"
      ? Radio
      : learningType === "PRACTICAL"
      ? Wrench
      : PlayCircle;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      {/* Liquid Glass Hero */}
      <section className="relative overflow-hidden bg-[#0B1B3A] text-white py-16 border-b border-white/10">
        <div
          className={`absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-35 pointer-events-none ${accentGradient}`}
        />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#FF6B5E]/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-white/10 backdrop-blur-md border border-white/20 text-[#5EEAD4] mb-5 shadow-sm">
              <Icon className="w-3.5 h-3.5 text-[#FF6B5E]" />
              <span>{meta.label}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight leading-tight">
              {headline}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed max-w-2xl">
              {meta.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {highlights.map((item) => (
                <div
                  key={item}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-white/95"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B5E] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="btn-primary"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 text-white text-sm font-bold transition-all"
              >
                <span>View Full Catalog</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        {/* Switcher Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {(["ONLINE", "RECORDED", "PRACTICAL"] as CourseLearningType[]).map(
              (typeKey) => {
                const itemMeta = LEARNING_TYPE_META[typeKey];
                const isActive = typeKey === learningType;
                return (
                  <Link
                    key={typeKey}
                    href={itemMeta.href}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                      isActive
                        ? itemMeta.pillActiveClass
                        : "bg-white/80 backdrop-blur-sm text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {itemMeta.shortLabel}
                  </Link>
                );
              }
            )}
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {courses.length} {courses.length === 1 ? "course" : "courses"} available
          </span>
        </div>

        {courses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course, idx) => (
              <ScrollReveal
                key={course.id}
                delay={idx * 60}
                direction="up"
                distance={16}
              >
                <CourseCard course={course} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs p-8">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center mx-auto text-[#FF6B5E] mb-4">
              <BookOpen className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[#0B1B3A] mb-1">
              New {meta.shortLabel} Cohorts Coming Soon
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
              We&apos;re currently preparing upcoming {meta.label.toLowerCase()} programs. Explore our other available courses or apply now to get notified first.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B1B3A] text-white hover:bg-[#132752] transition-colors"
              >
                Browse All Courses
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#FF6B5E] text-[#0B1B3A] hover:bg-[#0F766E] transition-colors"
              >
                Apply Now
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
