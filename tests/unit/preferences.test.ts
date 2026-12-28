import { describe, it, expect } from "vitest";
import {
  UI_STRINGS,
  getDirectionForLang,
  normalizeLang,
  normalizeTheme,
} from "@/components/providers/PreferencesProvider";

describe("preferences helpers (light/dark & EN/UR RTL)", () => {
  it("normalizes theme and language values safely", () => {
    expect(normalizeTheme("dark")).toBe("dark");
    expect(normalizeTheme("light")).toBe("light");
    expect(normalizeTheme("invalid")).toBe("light");
    expect(normalizeLang("ur")).toBe("ur");
    expect(normalizeLang("en")).toBe("en");
    expect(normalizeLang(null)).toBe("en");
  });

  it("maps Urdu to RTL and English to LTR", () => {
    expect(getDirectionForLang("ur")).toBe("rtl");
    expect(getDirectionForLang("en")).toBe("ltr");
  });

  it("provides Urdu translations matching core English nav keys", () => {
    const enKeys = Object.keys(UI_STRINGS.en);
    for (const k of enKeys) {
      expect(UI_STRINGS.ur[k]).toBeTruthy();
    }
  });
});
