"use client";

import React from "react";
import { Sun, Moon, Languages } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export function PreferencesToggle({ compact = false }: { compact?: boolean }) {
  const { theme, lang, toggleTheme, toggleLang } = usePreferences();

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={theme === "dark" ? "Light mode" : "Dark mode"}
        className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full liquid-glass-pill text-slate-700 hover:text-[#FF6B00] transition-colors cursor-pointer"
      >
        {theme === "dark" ? (
          <Sun className="w-4 h-4 text-amber-400" />
        ) : (
          <Moon className="w-4 h-4 text-[#0B1B3D]" />
        )}
      </button>

      <button
        type="button"
        onClick={toggleLang}
        aria-label={lang === "ur" ? "Switch language to English" : "Switch language to Urdu"}
        title={lang === "ur" ? "English" : "اردو"}
        className="min-h-[36px] px-2.5 inline-flex items-center gap-1 rounded-full liquid-glass-pill text-[11px] font-bold text-[#0B1B3D] hover:text-[#FF6B00] transition-colors cursor-pointer whitespace-nowrap"
      >
        <Languages className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span>{lang === "ur" ? "EN" : "اردو"}</span>}
      </button>
    </div>
  );
}
