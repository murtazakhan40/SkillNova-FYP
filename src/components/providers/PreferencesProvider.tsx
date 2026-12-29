"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark";
export type LanguageMode = "en" | "ur";

export function normalizeTheme(raw: string | null | undefined): ThemeMode {
  return raw === "dark" ? "dark" : "light";
}

export function normalizeLang(raw: string | null | undefined): LanguageMode {
  return raw === "ur" ? "ur" : "en";
}

export function getDirectionForLang(lang: LanguageMode): "ltr" | "rtl" {
  return lang === "ur" ? "rtl" : "ltr";
}

export const UI_STRINGS: Record<LanguageMode, Record<string, string>> = {
  en: {
    home: "Home",
    programs: "Programs",
    online: "Online",
    recorded: "Recorded",
    practical: "Practical",
    school: "School (1-12)",
    courses: "All Courses",
    verify: "Verify",
    signIn: "Sign In",
    applyNow: "Apply Now",
    lightMode: "Light",
    darkMode: "Dark",
  },
  ur: {
    home: "ہوم",
    programs: "پروگرامز",
    online: "آن لائن",
    recorded: "ریکارڈ شدہ",
    practical: "پریکٹیکل",
    school: "اسکول (1-12)",
    courses: "تمام کورسز",
    verify: "تصدیق",
    signIn: "لاگ ان",
    applyNow: "داخلہ لیں",
    lightMode: "روشن",
    darkMode: "تاریک",
  },
};

interface PreferencesContextValue {
  theme: ThemeMode;
  lang: LanguageMode;
  dir: "ltr" | "rtl";
  toggleTheme: () => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  theme: "light",
  lang: "en",
  dir: "ltr",
  toggleTheme: () => {},
  toggleLang: () => {},
  t: (key) => UI_STRINGS.en[key] || key,
});

function applyToDocument(theme: ThemeMode, lang: LanguageMode) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  root.lang = lang;
  root.dir = getDirectionForLang(lang);
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [lang, setLang] = useState<LanguageMode>("en");

  useEffect(() => {
    try {
      const savedTheme = normalizeTheme(localStorage.getItem("sn_theme"));
      const savedLang = normalizeLang(localStorage.getItem("sn_lang"));
      localStorage.removeItem("sn_palette");
      setTheme(savedTheme);
      setLang(savedLang);
      applyToDocument(savedTheme, savedLang);
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    setTheme(next);
    try {
      localStorage.setItem("sn_theme", next);
    } catch {}
    applyToDocument(next, lang);
  };

  const toggleLang = () => {
    const next: LanguageMode = lang === "en" ? "ur" : "en";
    setLang(next);
    try {
      localStorage.setItem("sn_lang", next);
    } catch {}
    applyToDocument(theme, next);
  };

  const t = (key: string) => UI_STRINGS[lang][key] || UI_STRINGS.en[key] || key;

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        lang,
        dir: getDirectionForLang(lang),
        toggleTheme,
        toggleLang,
        t,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
