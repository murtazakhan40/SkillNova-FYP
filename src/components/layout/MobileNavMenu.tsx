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
    avatar?: string | null;
  } | null;
  dashboardLink: string;
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";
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

  const primaryItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/school-education", label: "School (1-12)", icon: GraduationCap },
    { href: "/verify", label: "Verify Certificate", icon: ShieldCheck },
    { href: "/about", label: "About", icon: Info },
  ];

  const programItems = [
    { href: "/online-courses", label: "Online Live Classes", icon: Video },
    { href: "/recorded-courses", label: "Recorded Lectures", icon: PlayCircle },
    { href: "/practical-courses", label: "Practical Classes", icon: Wrench },
    { href: "/courses", label: "All Courses", icon: BookOpen },
  ];

  const portalLabel =
    user?.role === "ADMIN"
      ? "Admin Console"
      : user?.role === "TRAINER"
      ? "Trainer Studio"
      : user?.role === "PARENT"
      ? "Parent Portal"
      : "Student Portal";

  const hasValidAvatar =
    user?.avatar &&
    (user.avatar.startsWith("http://") ||
      user.avatar.startsWith("https://") ||
      user.avatar.startsWith("/"));

  return (
    <div className="xl:hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full border border-[#0B1B3A]/25 dark:border-[#5EEAD4]/40 bg-white dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-white hover:bg-[#F5FBFA] dark:hover:bg-white/10 transition-colors cursor-pointer"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 top-[74px] sm:top-20 z-40 liquid-glass-backdrop"
            onClick={() => setIsOpen(false)}
          />
          <div
            className="fixed inset-x-3 top-[82px] sm:top-[88px] z-50 bg-white dark:bg-[#0B1B3A] border border-[#0B1B3A]/15 dark:border-[#5EEAD4]/25 shadow-2xl rounded-[24px] p-4 sm:p-5 space-y-4 animate-in slide-in-from-top-2 max-h-[calc(100vh-96px)] overflow-y-auto"
            role="dialog"
            aria-label="Mobile Navigation"
          >
            {user && (
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F5FBFA] dark:bg-[#0F2248] border border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20">
                {hasValidAvatar ? (
                  <img
                    src={user.avatar!}
                    alt={`${user.name} profile photo`}
                    className="w-10 h-10 rounded-full object-cover border border-[#0F766E]/30 bg-white shrink-0"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-10 h-10 rounded-full bg-[#0F766E] text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                  >
                    {getInitials(user.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#0B1B3A] dark:text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#5EEAD4]">
                    {user.role}
                  </p>
                </div>
              </div>
            )}

            <nav aria-label="Mobile navigation links" className="space-y-3">
              <div className="space-y-1">
                {primaryItems.map((item) => {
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
                      className={`min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-colors ${
                        isActive
                          ? "bg-[#0F766E] text-white shadow-sm"
                          : "text-[#0B1B3A] dark:text-white hover:bg-[#F5FBFA] dark:hover:bg-white/10"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-white" : "text-[#0F766E] dark:text-[#5EEAD4]"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 space-y-1">
                <p className="px-4 text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E] dark:text-[#5EEAD4]">
                  Programs
                </p>
                {programItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`min-h-[44px] flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-bold transition-colors ${
                        isActive
                          ? "bg-[#0F766E] text-white shadow-sm"
                          : "text-[#0B1B3A] dark:text-white hover:bg-[#F5FBFA] dark:hover:bg-white/10"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-white" : "text-[#0F766E] dark:text-[#5EEAD4]"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </nav>

            <div className="pt-3 border-t border-[#0B1B3A]/10 dark:border-[#5EEAD4]/20 flex flex-col gap-2.5">
              {user ? (
                <>
                  <Link
                    href={dashboardLink}
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm font-extrabold bg-[#0F766E] text-white hover:bg-[#0D645D] transition-colors shadow-sm"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#5EEAD4]" />
                    <span>Open {portalLabel}</span>
                  </Link>
                  <form action={logoutAction} className="w-full">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold text-[#0B1B3A] dark:text-white border border-[#0B1B3A]/25 dark:border-[#5EEAD4]/40 hover:bg-[#F5FBFA] dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </form>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-bold text-[#0B1B3A] dark:text-white border border-[#0B1B3A]/25 dark:border-[#5EEAD4]/40 hover:bg-[#F5FBFA] dark:hover:bg-white/10 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-extrabold bg-[#FF6B5E] text-[#0B1B3A] hover:bg-[#F05244] shadow-sm transition-colors"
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
