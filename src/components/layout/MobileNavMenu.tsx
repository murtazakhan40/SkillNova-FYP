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

  // Close drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/courses", label: "Explore Courses", icon: BookOpen },
    { href: "/verify", label: "Verify Certificate", icon: ShieldCheck },
    { href: "/about", label: "About Academy", icon: Info },
  ];

  const portalLabel =
    user?.role === "ADMIN"
      ? "Admin Console"
      : user?.role === "TRAINER"
      ? "Trainer Studio"
      : "Student Portal";

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        className="p-2 rounded-xl text-slate-700 hover:text-[#0B1B3D] hover:bg-slate-100 transition-colors cursor-pointer"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {isOpen && (
        <div
          className="fixed inset-x-0 top-20 z-50 bg-white/98 backdrop-blur-md border-b border-slate-200 shadow-2xl px-4 py-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150"
          role="dialog"
          aria-label="Mobile Navigation"
        >
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                    isActive
                      ? "bg-[#0B1B3D] text-white"
                      : "text-slate-700 hover:bg-slate-100 hover:text-[#0B1B3D]"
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

          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2.5">
            {user ? (
              <>
                <Link
                  href={dashboardLink}
                  onClick={() => setIsOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold bg-[#0B1B3D] text-white hover:bg-[#132752] transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-[#FF6B00]" />
                  <span>Open {portalLabel}</span>
                </Link>
                <form action={logoutAction} className="w-full">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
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
                  className="flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-[#FF6B00] to-[#EA580C] text-white shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Enroll Free</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
