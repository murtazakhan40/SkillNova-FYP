"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ShieldCheck,
  Video,
  PlayCircle,
  Wrench,
  GraduationCap,
} from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

const DESKTOP_LINKS = [
  { href: "/", key: "home", icon: null },
  { href: "/online-courses", key: "online", icon: Video },
  { href: "/recorded-courses", key: "recorded", icon: PlayCircle },
  { href: "/practical-courses", key: "practical", icon: Wrench },
  { href: "/school-education", key: "school", icon: GraduationCap },
  { href: "/courses", key: "courses", icon: BookOpen },
  { href: "/verify", key: "verify", icon: ShieldCheck },
];

export function DesktopNavLinks() {
  const pathname = usePathname();
  const { t } = usePreferences();

  return (
    <nav
      aria-label="Main navigation"
      className="hidden lg:flex items-center gap-0.5 p-1.5 rounded-full liquid-glass-pill text-xs font-semibold text-slate-700"
    >
      {DESKTOP_LINKS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`px-3.5 py-2 rounded-full flex items-center gap-1.5 transition-all duration-200 whitespace-nowrap ${
              isActive
                ? "bg-[#0B1B3D] text-white shadow-sm font-bold"
                : "text-slate-700 hover:bg-white/90 hover:text-[#0B1B3D] hover:shadow-xs"
            }`}
          >
            {Icon && (
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  isActive ? "text-[#FF6B00]" : "text-slate-400"
                }`}
              />
            )}
            <span>{t(item.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
