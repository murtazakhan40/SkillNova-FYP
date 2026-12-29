"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { 
  Bell, 
  Menu, 
  X, 
  Globe, 
  LogOut, 
  Award, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  Users, 
  ShieldCheck, 
  FileCheck2 
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import type { DashboardNotification } from "@/lib/notifications";

interface DashboardHeaderProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: "STUDENT" | "TRAINER" | "ADMIN" | string;
    avatar?: string | null;
  };
  notifications?: DashboardNotification[];
  onToggleMobileSidebar: () => void;
  isMobileSidebarOpen: boolean;
  isNotifOpenExternal?: boolean;
  onNotifOpenChange?: (open: boolean) => void;
}

export function DashboardHeader({
  user,
  notifications = [],
  onToggleMobileSidebar,
  isMobileSidebarOpen,
  isNotifOpenExternal,
  onNotifOpenChange,
}: DashboardHeaderProps) {
  const [internalNotifOpen, setInternalNotifOpen] = useState(false);
  const isNotifOpen = isNotifOpenExternal !== undefined ? isNotifOpenExternal : internalNotifOpen;
  const setIsNotifOpen = (next: boolean) => {
    setInternalNotifOpen(next);
    if (onNotifOpenChange) {
      onNotifOpenChange(next);
    }
  };
  const [unreadList, setUnreadList] = useState<DashboardNotification[]>(notifications);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUnreadList(notifications);
  }, [notifications]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setInternalNotifOpen(false);
        if (onNotifOpenChange) onNotifOpenChange(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setInternalNotifOpen(false);
        if (onNotifOpenChange) onNotifOpenChange(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onNotifOpenChange]);

  // Hydrate persistent read state from localStorage for derived alerts
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`sn_read_notifs_${user.id}`);
      const readIds: string[] = raw ? JSON.parse(raw) : [];
      if (readIds.length > 0) {
        setUnreadList((prev) =>
          prev.map((n) => (readIds.includes(n.id) ? { ...n, unread: false } : n))
        );
      }
    } catch {}
  }, [user.id]);

  const unreadCount = unreadList.filter((n) => n.unread).length;

  const markAllRead = () => {
    setUnreadList((prev) => {
      const allIds = prev.map((n) => n.id);
      try {
        localStorage.setItem(`sn_read_notifs_${user.id}`, JSON.stringify(allIds));
      } catch {}
      return prev.map((n) => ({ ...n, unread: false }));
    });
    fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    }).catch(() => {});
  };

  const markItemRead = (id: string) => {
    setUnreadList((prev) => {
      try {
        const raw = localStorage.getItem(`sn_read_notifs_${user.id}`);
        const readIds: string[] = raw ? JSON.parse(raw) : [];
        if (!readIds.includes(id)) {
          readIds.push(id);
          localStorage.setItem(`sn_read_notifs_${user.id}`, JSON.stringify(readIds));
        }
      } catch {}
      return prev.map((n) => (n.id === id ? { ...n, unread: false } : n));
    });
    fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id }),
    }).catch(() => {});
  };

  const headerTag = {
    STUDENT: "ADMISSIONS",
    TRAINER: "FACULTY STUDIO",
    ADMIN: "ADMIN CONSOLE",
  }[user.role as "STUDENT" | "TRAINER" | "ADMIN"] || "ADMISSIONS";

  return (
    <header className="w-full liquid-glass rounded-[22px] px-4 sm:px-6 py-3 shrink-0 z-20">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle + Portal Subtitle + Welcome Heading */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label={isMobileSidebarOpen ? "Close menu" : "Open menu"}
            className="lg:hidden p-2 rounded-full liquid-glass-pill text-slate-700 hover:text-[#0B1B3A] transition-all cursor-pointer"
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="min-w-0">
            <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF6B5E]">
              {headerTag}
            </div>
            <h1 className="text-lg sm:text-xl font-black text-[#0B1B3A] tracking-tight leading-tight truncate">
              Welcome, {user.name}
            </h1>
          </div>
        </div>

        {/* Right: Notification Bell Pill + View Site + Log Out */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Notification Bell Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              aria-label="Notifications"
              className="relative p-2.5 rounded-full liquid-glass-pill text-slate-700 hover:text-[#0B1B3A] hover:bg-white/90 transition-all cursor-pointer"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6B5E] text-[#0B1B3A] text-[10px] font-black flex items-center justify-center ring-2 ring-white shadow-xs">
                  {unreadCount}
                </span>
              ) : (
                unreadList.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
                )
              )}
            </button>

            {/* Liquid Glass Notification Dropdown Panel */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-[24px] liquid-glass-elevated py-3 z-50 animate-in zoom-in-95">
                <div className="px-4 py-2.5 border-b border-slate-200/70 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-extrabold text-[#0B1B3A]">
                      Activity Alerts & Updates
                    </h3>
                    <p className="text-[10px] text-slate-500">
                      Synchronized academic notifications
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[10px] font-bold text-[#FF6B5E] hover:underline px-2 py-1 rounded-full hover:bg-orange-50/80 transition-colors cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-200/60">
                  {unreadList.length > 0 ? (
                    unreadList.map((item) => {
                      const icon = {
                        CERTIFICATE: <Award className="w-4 h-4 text-emerald-600" />,
                        QUIZ: <CheckCircle2 className="w-4 h-4 text-[#FF6B5E]" />,
                        ENROLLMENT: <Clock className="w-4 h-4 text-blue-600" />,
                        ASSIGNMENT: <FileCheck2 className="w-4 h-4 text-emerald-600" />,
                        ACADEMIC: <Sparkles className="w-4 h-4 text-[#FF6B5E]" />,
                        USER: <Users className="w-4 h-4 text-[#0B1B3A]" />,
                        SYSTEM: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
                      }[item.type] || <Sparkles className="w-4 h-4 text-slate-600" />;

                      return (
                        <Link
                          key={item.id}
                          href={item.link}
                          onClick={() => {
                            markItemRead(item.id);
                            setIsNotifOpen(false);
                          }}
                          className={`flex items-start gap-3 p-3.5 hover:bg-white/80 transition-colors ${
                            item.unread ? "bg-orange-50/45" : ""
                          }`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-white/90 border border-slate-200/70 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                            {icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`text-xs font-bold truncate ${
                                  item.unread ? "text-[#0B1B3A]" : "text-slate-700"
                                }`}
                              >
                                {item.title}
                              </span>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {item.timestamp}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                              {item.message}
                            </p>
                          </div>
                        </Link>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No notifications at this time.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* "View site" pill */}
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full liquid-glass-pill text-xs font-bold text-[#0B1B3A] hover:bg-white/90 transition-all"
          >
            <Globe className="w-3.5 h-3.5 text-[#FF6B5E]" />
            <span>View site</span>
          </Link>

          {/* "Log out" pill */}
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full liquid-glass-pill text-xs font-bold text-slate-700 hover:text-red-600 hover:bg-red-50/90 hover:border-red-200 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
