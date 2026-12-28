import React from "react";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { BookOpen, Calendar, Award, Video, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PrimaryKidsHomePage() {
  const user = await requireAuth();

  const tiles = [
    {
      href: "/dashboard/student/courses",
      title: "My Lessons",
      subtitle: "Watch videos & read notes",
      icon: BookOpen,
      bg: "bg-[#0B1B3D] text-white",
      iconBg: "bg-white/15 text-[#FF8533]",
    },
    {
      href: "/dashboard/student/live-classes",
      title: "Live Class",
      subtitle: "Join your teacher",
      icon: Video,
      bg: "bg-gradient-to-br from-[#FF6B00] to-[#EA580C] text-white",
      iconBg: "bg-white/20 text-white",
    },
    {
      href: "/dashboard/student/school-portal",
      title: "Homework & Timetable",
      subtitle: "See today's work",
      icon: Calendar,
      bg: "bg-white text-[#0B1B3D] border-2 border-[#0B1B3D]/15",
      iconBg: "bg-orange-50 text-[#FF6B00]",
    },
    {
      href: "/dashboard/student/school-portal",
      title: "My Stars & Results",
      subtitle: "Print your result card",
      icon: Award,
      bg: "bg-white text-[#0B1B3D] border-2 border-[#0B1B3D]/15",
      iconBg: "bg-[#0B1B3D]/10 text-[#0B1B3D]",
    },
  ];

  return (
    <DashboardShell user={user} notifications={[]}>
      <div className="max-w-4xl mx-auto space-y-6 pb-10">
        <div className="glass-card p-6 text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-[#0B1B3D]">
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
