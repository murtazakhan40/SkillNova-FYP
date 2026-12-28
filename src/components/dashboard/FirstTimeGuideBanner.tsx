"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, X, BookOpen, CheckCircle2, Award, Users, CreditCard, Calendar } from "lucide-react";

interface FirstTimeGuideBannerProps {
  role: "STUDENT" | "PARENT";
}

export function FirstTimeGuideBanner({ role }: FirstTimeGuideBannerProps) {
  const storageKey = `sn_guide_dismissed_${role.toLowerCase()}`;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey) !== "true") {
        setVisible(true);
      }
    } catch {}
  }, [storageKey]);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(storageKey, "true");
    } catch {}
  };

  if (!visible) return null;

  const steps =
    role === "PARENT"
      ? [
          { icon: Users, title: "1. Check Your Child", text: "See only your own linked children." },
          { icon: Calendar, title: "2. Watch Attendance", text: "Track live classes and lab visits." },
          { icon: CreditCard, title: "3. Track Fees & Results", text: "Review fee status and quiz marks." },
        ]
      : [
          { icon: BookOpen, title: "1. Open a Lesson", text: "Tap Continue Learning to watch videos." },
          { icon: CheckCircle2, title: "2. Take Quizzes", text: "Check homework and class tests." },
          { icon: Award, title: "3. Earn Rewards", text: "Get Roll #, result cards & certificates." },
        ];

  return (
    <div className="glass-card p-5 border-2 border-[#FF6B00]/25 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3D]">
          <Sparkles className="w-4 h-4 text-[#FF6B00]" />
          <span>{role === "PARENT" ? "Quick Parent Guide" : "Quick Start Guide"}</span>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss quick guide"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>Got it</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF6B00] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#0B1B3D]">{s.title}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">{s.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
