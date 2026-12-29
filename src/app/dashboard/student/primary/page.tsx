import React from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { BookOpen, Calendar, Award, Video, Users, Volume2, Sparkles, Calculator, ClipboardCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PrimaryKidsHomePage() {
  const user = await requireAuth();

  const tiles = [
    {
      href: "/school-education/class-1",
      title: "Class 1 Picture Lessons",
      subtitle: "English, Urdu, Math, GK, Islamiat & Nazra Quran with audio",
      icon: Volume2,
      bg: "bg-gradient-to-br from-[#FF6B5E] to-[#0F766E] text-white",
      iconBg: "bg-white/20 text-white",
    },
    {
      href: "/school-education/class-2",
      title: "Class 2 Fun Activities",
      subtitle: "Matching pairs & tap-the-answer games for all 6 subjects",
      icon: Sparkles,
      bg: "bg-[#0B1B3A] text-white",
      iconBg: "bg-white/15 text-[#5EEAD4]",
    },
    {
      href: "/school-education/class-3",
      title: "Class 3 Reading Practice",
      subtitle: "Short passages & word lists for all 6 subjects",
      icon: BookOpen,
      bg: "bg-gradient-to-br from-emerald-600 to-teal-700 text-white",
      iconBg: "bg-white/20 text-white",
    },
    {
      href: "/school-education/class-4",
      title: "Class 4 Math Practice",
      subtitle: "7 subjects + step-by-step math solutions",
      icon: Calculator,
      bg: "bg-white text-[#0B1B3A] border-2 border-[#FF6B5E]/35",
      iconBg: "bg-orange-50 text-[#FF6B5E]",
    },
    {
      href: "/school-education/class-5",
      title: "Class 5 Revision Tests",
      subtitle: "Full-syllabus tests & weak-topic report",
      icon: ClipboardCheck,
      bg: "bg-gradient-to-br from-[#0B1B3A] to-indigo-900 text-white",
      iconBg: "bg-white/15 text-[#5EEAD4]",
    },
    {
      href: "/dashboard/student/courses",
      title: "My Lessons",
      subtitle: "Watch videos & read notes",
      icon: BookOpen,
      bg: "bg-white text-[#0B1B3A] border-2 border-[#0B1B3A]/15",
      iconBg: "bg-blue-50 text-[#0B1B3A]",
    },
    {
      href: "/dashboard/student/live-classes",
      title: "Live Class",
      subtitle: "Join your teacher",
      icon: Video,
      bg: "bg-white text-[#0B1B3A] border-2 border-[#FF6B5E]/30",
      iconBg: "bg-orange-50 text-[#FF6B5E]",
    },
    {
      href: "/dashboard/student/school-portal",
      title: "Homework & Timetable",
      subtitle: "See today's work",
      icon: Calendar,
      bg: "bg-white text-[#0B1B3A] border-2 border-[#0B1B3A]/15",
      iconBg: "bg-orange-50 text-[#FF6B5E]",
    },
    {
      href: "/dashboard/student/school-portal",
      title: "My Stars & Results",
      subtitle: "Print your result card",
      icon: Award,
      bg: "bg-white text-[#0B1B3A] border-2 border-[#0B1B3A]/15",
      iconBg: "bg-[#0B1B3A]/10 text-[#0B1B3A]",
    },
  ];

  return (
    <DashboardShell user={user} notifications={[]}>
      <div className="max-w-4xl mx-auto space-y-6 pb-10">
        <div className="glass-card p-6 text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3A]">
            Salam, {user.name.split(" ")[0]}!
          </h1>
          <p className="text-base text-slate-600 font-medium">
            Tap a big button below to start learning today.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.title}
                href={t.href}
                className={`${t.bg} rounded-3xl p-8 flex flex-col items-center text-center gap-4 shadow-lg hover:-translate-y-1 transition-all min-h-[180px] justify-center`}
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${t.iconBg}`}>
                  <Icon className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-2xl font-heading font-extrabold">{t.title}</div>
                  <div className="text-sm opacity-85 mt-1">{t.subtitle}</div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-950">
          <Users className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>For Parents:</strong> Primary students (Classes 1–5) should use this screen together with a parent or guardian. Check homework, attendance, and result cards safely in the Parent Portal.
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
