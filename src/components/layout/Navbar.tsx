import React from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { SkillNovaLogo } from "@/components/brand/SkillNovaLogo";
import {
  Sparkles,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { MobileNavMenu } from "@/components/layout/MobileNavMenu";
import { DesktopNavLinks } from "@/components/layout/DesktopNavLinks";
import { PreferencesToggle } from "@/components/layout/PreferencesToggle";

export async function Navbar() {
  const user = await getCurrentUser();

  const getDashboardLink = () => {
    if (!user) return "/login";
    if (user.role === "ADMIN") return "/dashboard/admin";
    if (user.role === "TRAINER") return "/dashboard/trainer";
    return "/dashboard/student";
  };

  return (
    <header className="sticky top-0 z-50 w-full overflow-x-clip bg-white/82 backdrop-blur-2xl saturate-180 border-b border-white/80 shadow-[0_8px_32px_-8px_rgba(11,27,61,0.08)] transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Logo */}
        <div className="flex-shrink-0">
          <SkillNovaLogo size="md" />
        </div>

        {/* Desktop Liquid Glass Segmented Navigation Pill with Active Highlight */}
        <DesktopNavLinks />

        {/* Right CTA / User Status */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <PreferencesToggle />
          {user ? (
            <div className="hidden lg:flex items-center gap-2.5">
              <Link
                href={getDashboardLink()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-[#0B1B3D] text-white hover:bg-[#132752] btn-lift shadow-md shadow-slate-900/15 border border-white/15 whitespace-nowrap"
              >
                <LayoutDashboard className="w-4 h-4 text-[#FF6B00]" />
                <span>
                  {user.role === "ADMIN"
                    ? "Admin Console"
                    : user.role === "TRAINER"
                    ? "Trainer Studio"
                    : "Student Portal"}
                </span>
              </Link>

              <div className="flex items-center gap-1.5 p-1 rounded-full liquid-glass-pill">
                <div className="w-8 h-8 rounded-full bg-amber-400/90 flex items-center justify-center text-[#0B1B3D] font-extrabold text-xs overflow-hidden shadow-xs ring-1 ring-white">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </div>

                <form action={logoutAction} className="inline">
                  <button
                    type="submit"
                    title="Sign Out"
                    className="p-2 text-slate-500 hover:text-red-600 transition-colors rounded-full hover:bg-white/90 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="hidden lg:flex items-center gap-2">
              <Link
                href="/login"
                className="text-xs font-bold text-slate-700 hover:text-[#0B1B3D] px-3.5 py-2 rounded-full hover:bg-slate-900/[0.05] transition-all whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-gradient-to-r from-[#FF6B00] to-[#EA580C] text-white px-4 py-2.5 rounded-full shadow-lg shadow-orange-500/25 btn-lift group border border-orange-300/40 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 transition-transform group-hover:rotate-12" />
                <span>Apply Now</span>
              </Link>
            </div>
          )}

          {/* Mobile & Tablet Hamburger Drawer */}
          <MobileNavMenu
            user={user ? { name: user.name, role: user.role } : null}
            dashboardLink={getDashboardLink()}
          />
        </div>
      </div>
    </header>
  );
}
