"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  BookOpen,
  ShieldCheck,
  Sparkles,
  LayoutDashboard,
  LogOut,
  Home,
  Info,
  Video,
  PlayCircle,
  Wrench,
  GraduationCap,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

interface MobileNavMenuProps {
  user: {
    name: string;
    role: string;
  } | null;
  dashboardLink: string;
}

export function MobileNavMenu({ user, dashboardLink }: MobileNavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/online-courses", label: "Online Academy (Live)", icon: Video },
    { href: "/recorded-courses", label: "Recorded Lectures", icon: PlayCircle },
    { href: "/practical-courses", label: "Practical Classes", icon: Wrench },
    { href: "/school-education", label: "School Education (1-12)", icon: GraduationCap },
    { href: "/courses", label: "All Courses", icon: BookOpen },
    { href: "/verify", label: "Verify Credential", icon: ShieldCheck },
    { href: "/about", label: "About Academy", icon: Info },
  ];

  const portalLabel =
    user?.role === "ADMIN"
      ? "Admin Console"
      : user?.role === "TRAINER"
      ? "Trainer Studio"
      : "Student Portal";

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full liquid-glass-pill text-slate-700 hover:text-[#0B1B3D] transition-all cursor-pointer active:scale-95"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 top-20 z-40 liquid-glass-backdrop"
            onClick={() => setIsOpen(false)}
          />
          <div
            className="fixed inset-x-3 top-[76px] sm:top-[88px] z-50 liquid-glass-elevated rounded-[24px] p-4 sm:p-5 space-y-4 animate-in slide-in-from-top-2 max-h-[calc(100vh-92px)] overflow-y-auto"
            role="dialog"
            aria-label="Mobile Navigation"
          >
            <nav aria-label="Mobile navigation links" className="space-y-1.5">
              {navItems.map((item) => {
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
                    onClick={() => setIsOpen(false)}
                    className={`min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                      isActive
                        ? "bg-[#0B1B3D] text-white shadow-md shadow-slate-900/15"
                        : "text-slate-700 hover:bg-white/80 hover:text-[#0B1B3D]"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-[#FF6B00]" : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-200/70 flex flex-col gap-2.5">
              {user ? (
                <>
                  <Link
                    href={dashboardLink}
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm font-bold bg-[#0B1B3D] text-white hover:bg-[#132752] transition-colors shadow-md"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#FF6B00]" />
                    <span>Open {portalLabel}</span>
                  </Link>
                  <form action={logoutAction} className="w-full">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold text-red-600 bg-red-50/90 hover:bg-red-100 border border-red-200/70 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </form>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-bold text-slate-700 bg-white/80 border border-slate-200/80 hover:bg-white transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold bg-gradient-to-r from-[#FF6B00] to-[#EA580C] text-white shadow-md shadow-orange-500/25"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Apply Now</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
