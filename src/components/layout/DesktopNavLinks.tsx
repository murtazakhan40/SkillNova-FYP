"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ShieldCheck,
  Video,
  PlayCircle,
  Wrench,
  GraduationCap,
  ChevronDown,
} from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

const PROGRAM_ITEMS = [
  {
    href: "/online-courses",
    label: "Online Live Classes",
    desc: "Learn live with your teacher",
    icon: Video,
  },
  {
    href: "/recorded-courses",
    label: "Recorded Lectures",
    desc: "Watch videos anytime",
    icon: PlayCircle,
  },
  {
    href: "/practical-courses",
    label: "Practical Classes",
    desc: "Hands-on lab sessions",
    icon: Wrench,
  },
  {
    href: "/courses",
    label: "All Courses",
    desc: "Browse every course",
    icon: BookOpen,
  },
];

export function DesktopNavLinks() {
  const pathname = usePathname();
  const { t } = usePreferences();
  const [programsOpen, setProgramsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isProgramActive = PROGRAM_ITEMS.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  useEffect(() => {
    setProgramsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!programsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProgramsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProgramsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [programsOpen]);

  const isHomeActive = pathname === "/";
  const isSchoolActive =
    pathname === "/school-education" || pathname.startsWith("/school-education/");
  const isVerifyActive =
    pathname === "/verify" || pathname.startsWith("/verify/");

  return (
    <nav
      aria-label="Main navigation"
      className="hidden xl:flex items-center gap-1 p-1 rounded-full border border-[#0B1B3A]/12 dark:border-[#5EEAD4]/25 bg-[#F5FBFA] dark:bg-[#0F2248] text-xs font-semibold"
    >
      <Link
        href="/"
        aria-current={isHomeActive ? "page" : undefined}
        className={`px-3.5 py-2 rounded-full flex items-center gap-1.5 whitespace-nowrap transition-colors ${
          isHomeActive ? "bg-[#0F766E] text-white shadow-sm font-bold" : "smwa-nav-link"
        }`}
      >
        <span>{t("home")}</span>
      </Link>

      {/* Programs Dropdown: groups Online, Recorded, Practical, and All Courses */}
      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setProgramsOpen((prev) => !prev)}
          aria-expanded={programsOpen}
          aria-haspopup="menu"
          className={`px-3.5 py-2 rounded-full flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
            isProgramActive || programsOpen
              ? "bg-[#0F766E] text-white shadow-sm font-bold"
              : "smwa-nav-link"
          }`}
        >
          <span>{t("programs")}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              programsOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {programsOpen && (
          <div
            role="menu"
            className="absolute left-0 top-full mt-2 w-72 rounded-2xl bg-white dark:bg-[#0B1B3A] border border-[#0B1B3A]/15 dark:border-[#5EEAD4]/25 shadow-xl p-2 space-y-1 z-50"
          >
            {PROGRAM_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setProgramsOpen(false)}
                  className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                    active
                      ? "bg-[#0F766E] text-white"
                      : "text-[#0B1B3A] dark:text-white hover:bg-[#F5FBFA] dark:hover:bg-white/10"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#E6F7F5] dark:bg-[#0F766E]/30 text-[#0F766E] dark:text-[#5EEAD4]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold leading-tight">
                      {item.label}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        active ? "text-white/85" : "text-slate-500 dark:text-slate-300"
                      }`}
                    >
                      {item.desc}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <Link
        href="/school-education"
        aria-current={isSchoolActive ? "page" : undefined}
        className={`px-3.5 py-2 rounded-full flex items-center gap-1.5 whitespace-nowrap transition-colors ${
          isSchoolActive ? "bg-[#0F766E] text-white shadow-sm font-bold" : "smwa-nav-link"
        }`}
      >
        <GraduationCap
          className={`w-3.5 h-3.5 shrink-0 ${
            isSchoolActive ? "text-white" : "text-[#0F766E] dark:text-[#5EEAD4]"
          }`}
        />
        <span>{t("school")}</span>
      </Link>

      <Link
        href="/verify"
        aria-current={isVerifyActive ? "page" : undefined}
        className={`px-3.5 py-2 rounded-full flex items-center gap-1.5 whitespace-nowrap transition-colors ${
          isVerifyActive ? "bg-[#0F766E] text-white shadow-sm font-bold" : "smwa-nav-link"
        }`}
      >
        <ShieldCheck
          className={`w-3.5 h-3.5 shrink-0 ${
            isVerifyActive ? "text-white" : "text-[#0F766E] dark:text-[#5EEAD4]"
          }`}
        />
        <span>{t("verify")}</span>
      </Link>
    </nav>
  );
}
