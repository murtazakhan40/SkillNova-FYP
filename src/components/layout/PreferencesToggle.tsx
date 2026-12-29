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
        className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-full border border-[#0B1B3A]/25 dark:border-[#5EEAD4]/40 bg-white dark:bg-[#0B1B3A] text-[#0B1B3A] dark:text-[#5EEAD4] hover:bg-[#F5FBFA] dark:hover:bg-white/10 transition-colors cursor-pointer"
      >
        {theme === "dark" ? (
          <Sun className="w-4 h-4 text-[#5EEAD4]" />
        ) : (
          <Moon className="w-4 h-4 text-[#0B1B3A]" />
        )}
      </button>

      <button
        type="button"
        onClick={toggleLang}
        aria-label={lang === "ur" ? "Switch language to English" : "Switch language to Urdu"}
        title={lang === "ur" ? "English" : "اردو"}
        className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-full border border-[#0B1B3A]/25 dark:border-[#5EEAD4]/40 bg-white dark:bg-[#0B1B3A] text-xs font-bold text-[#0B1B3A] dark:text-white hover:bg-[#F5FBFA] dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
      >
        <Languages className="w-3.5 h-3.5 shrink-0 text-[#0B1B3A] dark:text-[#5EEAD4]" />
        {!compact && <span>{lang === "ur" ? "EN" : "اردو"}</span>}
      </button>
    </div>
  );
}
