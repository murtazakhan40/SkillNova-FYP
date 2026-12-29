"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SkillNovaLogo } from "@/components/brand/SkillNovaLogo";
import { SafetyReportButton } from "@/components/safety/SafetyReportButton";
import { logoutAllDevicesAction } from "@/app/actions/security-auth";
import { 
  BookOpen, 
  Award, 
  LayoutDashboard, 
  PlusCircle, 
  Users, 
  BarChart3, 
  HelpCircle,
  UserCheck,
  Compass,
  X,
  Settings,
  Layers,
  Bell,
  FileCheck2,
  Video,
  Wrench,
  CreditCard,
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
  LogOut
} from "lucide-react";

interface DashboardSidebarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: "STUDENT" | "TRAINER" | "ADMIN" | string;
    avatar?: string | null;
  };
  unreadNotifications?: number;
  onOpenNotifications?: () => void;
  onCloseMobile?: () => void;
  variant?: "floating" | "docked";
}

export function DashboardSidebar({
  user,
  unreadNotifications = 0,
  onOpenNotifications,
  onCloseMobile,
  variant = "floating",
}: DashboardSidebarProps) {
  const pathname = usePathname();

  // 2-Letter Initials for badge circle
  const initials =
    user.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || user.name.slice(0, 2).toUpperCase();

  // Role-specific Navigation Groups
  const studentLinks = [
    { label: "Dashboard", href: "/dashboard/student", icon: LayoutDashboard },
    { label: "Admissions", href: "/dashboard/student/admissions", icon: FileCheck2 },
    { label: "School Admission", href: "/dashboard/student/school-admissions", icon: GraduationCap },
    { label: "Monthly Fees", href: "/dashboard/student/fees", icon: CreditCard },
    { label: "Timetable & Results", href: "/dashboard/student/school-portal", icon: BookOpen },
    { label: "Primary Kids Mode", href: "/dashboard/student/primary", icon: LayoutDashboard },
    { label: "Live Classes", href: "/dashboard/student/live-classes", icon: Video },
    { label: "Practical Labs", href: "/dashboard/student/practicals", icon: Wrench },
    { label: "My Courses", href: "/dashboard/student/courses", icon: BookOpen },
    { label: "Quizzes & Assessments", href: "/dashboard/student/quizzes", icon: HelpCircle },
    { label: "Certificates", href: "/dashboard/student/certificates", icon: Award },
  ];

  const trainerLinks = [
    { label: "Dashboard", href: "/dashboard/trainer", icon: LayoutDashboard },
    { label: "Live Classes", href: "/dashboard/trainer/live-classes", icon: Video },
    { label: "Practical Labs", href: "/dashboard/trainer/practicals", icon: Wrench },
    { label: "Programs", href: "/dashboard/trainer/courses", icon: BookOpen },
    { label: "Add New Course", href: "/dashboard/trainer/new-course", icon: PlusCircle },
    { label: "Enrolled Students", href: "/dashboard/trainer/students", icon: Users },
    { label: "Assessments & Quizzes", href: "/dashboard/trainer/assessments", icon: HelpCircle },
  ];

  const adminLinks = [
    { label: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Admissions", href: "/dashboard/admin/admissions", icon: FileCheck2 },
    { label: "School Admissions", href: "/dashboard/admin/school-admissions", icon: GraduationCap },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "School (1-12)", href: "/dashboard/admin/school", icon: GraduationCap },
    { label: "Monthly Fees", href: "/dashboard/admin/school-fees", icon: CreditCard },
    { label: "Batches & Exams", href: "/dashboard/admin/school-batches", icon: Layers },
    { label: "Safety & Q&A", href: "/dashboard/admin/safety", icon: ShieldAlert },
    { label: "Audit Logs", href: "/dashboard/admin/audit-logs", icon: ShieldCheck },
    { label: "Course Moderation", href: "/dashboard/admin/courses", icon: BookOpen },
    { label: "User Governance", href: "/dashboard/admin/users", icon: Users },
    { label: "Enrollment Oversight", href: "/dashboard/admin/enrollments", icon: Layers },
    { label: "Academic Reports", href: "/dashboard/admin/reports", icon: BarChart3 },
  ];

  const parentLinks = [
    { label: "Parent Portal", href: "/dashboard/parent", icon: LayoutDashboard },
  ];

  const roleTitle = {
    STUDENT: "APPLICANT PORTAL",
    TRAINER: "TRAINER STUDIO",
    ADMIN: "ADMIN GOVERNANCE",
    PARENT: "PARENT PORTAL",
  }[user.role as "STUDENT" | "TRAINER" | "ADMIN" | "PARENT"] || "APPLICANT PORTAL";

  const sectionTitle = {
    STUDENT: "ADMISSIONS",
    TRAINER: "CURRICULUM",
    ADMIN: "GOVERNANCE",
    PARENT: "FAMILY VIEW",
  }[user.role as "STUDENT" | "TRAINER" | "ADMIN" | "PARENT"] || "ADMISSIONS";

  const accountHref =
    user.role === "ADMIN"
      ? "/dashboard/admin/settings"
      : user.role === "TRAINER"
      ? "/dashboard/trainer/profile"
      : "/dashboard/student/profile";

  const links =
    user.role === "ADMIN"
      ? adminLinks
      : user.role === "TRAINER"
      ? trainerLinks
      : user.role === "PARENT"
      ? parentLinks
      : studentLinks;

  const handleLinkClick = () => {
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <aside
      className={`w-64 liquid-glass-dark text-slate-300 h-full max-h-full flex flex-col shrink-0 select-none overflow-hidden ${
        variant === "floating" ? "rounded-[26px]" : "border-r border-white/10"
      }`}
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-white/10 flex items-center justify-between shrink-0">
        <div>
          <SkillNovaLogo variant="light" size="sm" />
          <div className="mt-2.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest bg-amber-400/15 text-amber-300 border border-amber-400/25 uppercase">
              {roleTitle}
            </span>
          </div>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-2 rounded-full text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation Area */}
      <nav className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-1 custom-sidebar-scrollbar">
        {/* Main Section Header */}
        <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-300/80">
          {sectionTitle}
        </div>

        {/* Primary Links */}
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={handleLinkClick}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-white/16 text-white border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_16px_-4px_rgba(0,0,0,0.25)] font-bold"
                  : "text-slate-300 hover:bg-white/[0.08] hover:text-white border border-transparent"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? "text-[#5EEAD4]" : "text-slate-400"
                }`}
              />
              <span className="truncate">{link.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#FF6B5E] shadow-[0_0_8px_#FF6B5E]" />
              )}
            </Link>
          );
        })}

        {/* MY ACCOUNT Section */}
        <div className="pt-5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-300/80">
          MY ACCOUNT
        </div>

        <Link
          href={accountHref}
          onClick={handleLinkClick}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 ${
            pathname === accountHref
              ? "bg-white/16 text-white border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] font-bold"
              : "text-slate-300 hover:bg-white/[0.08] hover:text-white border border-transparent"
          }`}
        >
          <UserCheck className={`w-4 h-4 ${pathname === accountHref ? "text-[#5EEAD4]" : "text-slate-400"}`} />
          <span>My profile</span>
        </Link>

        {onOpenNotifications ? (
          <button
            type="button"
            onClick={onOpenNotifications}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-slate-400" />
              <span>Notifications</span>
            </div>
            {unreadNotifications > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6B5E] text-[#0B1B3A] shadow-xs">
                {unreadNotifications}
              </span>
            )}
          </button>
        ) : (
          <Link
            href={accountHref}
            onClick={handleLinkClick}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white transition-all duration-200"
          >
            <Bell className="w-4 h-4 text-slate-400" />
            <span>Notifications</span>
          </Link>
        )}

        <Link
          href={user.role === "ADMIN" ? "/dashboard/admin/settings" : `${accountHref}#account-settings`}
          onClick={handleLinkClick}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white transition-all duration-200"
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Account settings</span>
        </Link>

        {/* Public Portal Return Links */}
        <div className="pt-5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400/70">
          Public Portal
        </div>
        <Link
          href="/"
          onClick={handleLinkClick}
          className="flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-medium text-slate-400 hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          <Compass className="w-4 h-4 text-slate-400" />
          <span>Return to Homepage</span>
        </Link>
        <Link
          href="/courses"
          onClick={handleLinkClick}
          className="flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-medium text-slate-400 hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          <BookOpen className="w-4 h-4 text-slate-400" />
          <span>Browse Catalog</span>
        </Link>
        <div className="pt-2 space-y-1">
          <SafetyReportButton />
          <form action={logoutAllDevicesAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-400" />
              <span>Logout All Devices</span>
            </button>
          </form>
        </div>
      </nav>

      {/* Frosted User Footer Capsule */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.07] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] overflow-hidden">
          <div className="w-9 h-9 rounded-full bg-amber-400 text-[#0B1B3A] flex items-center justify-center font-black text-xs shrink-0 overflow-hidden ring-2 ring-white/25 shadow-xs">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="overflow-hidden min-w-0">
            <div className="text-xs font-bold text-white truncate">
              {user.name}
            </div>
            <div className="text-[11px] text-slate-300/80 truncate">
              {user.email}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
