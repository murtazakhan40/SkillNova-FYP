import React from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { SMWALogo } from "@/components/brand/SkillNovaLogo";
import {
  Sparkles,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { MobileNavMenu } from "@/components/layout/MobileNavMenu";
import { DesktopNavLinks } from "@/components/layout/DesktopNavLinks";
import { PreferencesToggle } from "@/components/layout/PreferencesToggle";

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";
}

export async function Navbar() {
  const user = await getCurrentUser();

  const getDashboardLink = () => {
    if (!user) return "/login";
    if (user.role === "ADMIN") return "/dashboard/admin";
    if (user.role === "TRAINER") return "/dashboard/trainer";
    if (user.role === "PARENT") return "/dashboard/parent";
    return "/dashboard/student";
  };

  const portalLabel =
    user?.role === "ADMIN"
      ? "Admin Console"
      : user?.role === "TRAINER"
      ? "Trainer Studio"
      : user?.role === "PARENT"
      ? "Parent Portal"
      : "My Portal";

  const hasValidAvatar =
    user?.avatar &&
    (user.avatar.startsWith("http://") ||
      user.avatar.startsWith("https://") ||
      user.avatar.startsWith("/"));

  return (
    <header className="sticky top-0 z-50 w-full smwa-navbar shadow-sm transition-colors">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 h-[74px] sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* SMWA Brand Logo */}
        <Link href="/" className="shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2">
          <SMWALogo size="md" />
        </Link>

        {/* Desktop Menu Bar Pill (#F5FBFA light / #0F1F42 dark) */}
        <DesktopNavLinks />

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <PreferencesToggle />

          {user ? (
            <div className="hidden xl:flex items-center gap-2">
              {/* Profile Photo + Portal CTA (Teal #0F766E with white text) */}
              <Link
                href={getDashboardLink()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-extrabold bg-[#0F766E] text-white hover:bg-[#0D645D] shadow-sm whitespace-nowrap transition-colors"
              >
                {hasValidAvatar ? (
                  <img
                    src={user.avatar!}
                    alt={`${user.name} profile photo`}
                    className="w-6 h-6 rounded-full object-cover border border-white/40 shrink-0 bg-white"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-6 h-6 rounded-full bg-white text-[#0F766E] text-[10px] font-bold flex items-center justify-center shrink-0"
                  >
                    {getInitials(user.name)}
                  </span>
                )}
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0 text-[#5EEAD4]" />
                <span>{portalLabel}</span>
              </Link>

              {/* Labeled Logout Button */}
              <form action={logoutAction} className="inline">
                <button
                  type="submit"
                  aria-label="Sign Out"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold border border-[#0B1B3A]/25 dark:border-[#5EEAD4]/40 bg-white dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-white hover:bg-[#F5FBFA] dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Logout</span>
                </button>
              </form>
            </div>
          ) : (
            <div className="hidden xl:flex items-center gap-2">
              <Link
                href="/login"
                className="text-xs font-bold border border-[#0B1B3A]/25 dark:border-[#5EEAD4]/40 text-[#0B1B3A] dark:text-white hover:bg-[#F5FBFA] dark:hover:bg-white/10 px-3.5 py-2 rounded-full whitespace-nowrap transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-[#FF6B5E] hover:bg-[#F05244] text-[#0B1B3A] px-4 py-2 rounded-full shadow-sm whitespace-nowrap transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Apply Now</span>
              </Link>
            </div>
          )}

          {/* Mobile & Tablet Drawer */}
          <div className="xl:hidden">
            <MobileNavMenu
              user={
                user
                  ? { name: user.name, role: user.role, avatar: user.avatar ?? null }
                  : null
              }
              dashboardLink={getDashboardLink()}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
