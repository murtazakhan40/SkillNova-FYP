"use client";

import React, { useState, useEffect } from "react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import type { DashboardNotification } from "@/lib/notifications";

interface DashboardShellProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: "STUDENT" | "TRAINER" | "ADMIN" | string;
    avatar?: string | null;
  };
  notifications?: DashboardNotification[];
  children: React.ReactNode;
}

export function DashboardShell({
  user,
  notifications = [],
  children,
}: DashboardShellProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    if (!isMobileSidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileSidebarOpen]);

  return (
    <div className="h-screen max-h-screen flex liquid-mesh-bg overflow-hidden relative">
      {/* Desktop Floating Liquid Glass Sidebar Rail */}
      <div className="hidden lg:flex lg:flex-col shrink-0 h-full p-3 pr-0 overflow-hidden">
        <DashboardSidebar
          user={user}
          unreadNotifications={unreadCount}
          onOpenNotifications={() => setIsNotifOpen(true)}
          variant="floating"
        />
      </div>

      {/* Mobile Drawer Backdrop & Frosted Drawer */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden liquid-glass-backdrop transition-opacity duration-300"
          onClick={() => setIsMobileSidebarOpen(false)}
        >
          <div
            className="fixed inset-y-2 left-2 z-50 w-64 max-w-[82vw] h-[calc(100%-1rem)] shadow-2xl overflow-hidden animate-in fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <DashboardSidebar
              user={user}
              unreadNotifications={unreadCount}
              onOpenNotifications={() => {
                setIsMobileSidebarOpen(false);
                setIsNotifOpen(true);
              }}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
              variant="floating"
            />
          </div>
        </div>
      )}

      {/* Main Content Area with Floating Glass Header */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <div className="px-3 sm:px-5 lg:px-6 pt-3 shrink-0 z-30">
          <DashboardHeader
            user={user}
            notifications={notifications}
            onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            isMobileSidebarOpen={isMobileSidebarOpen}
            isNotifOpenExternal={isNotifOpen}
            onNotifOpenChange={setIsNotifOpen}
          />
        </div>

        <main className="flex-1 min-h-0 min-w-0 p-3 sm:p-5 lg:p-6 overflow-y-auto overscroll-contain scroll-smooth">
          {children}
        </main>
      </div>
    </div>
  );
}
