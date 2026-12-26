"use client";

import type { Language } from "@/lib/getSongs";
import { getOrderedLanguages } from "@/lib/languagePreference";
import { useUIStrings } from "@/lib/uiStrings";

interface LanguageToggleProps {
  available: Language[];
  current: Language;
  onChange: (lang: Language) => void;
}

export default function LanguageToggle({
  available,
  current,
  onChange,
}: LanguageToggleProps) {
  const { t } = useUIStrings();
  if (available.length < 2) return null;
  const languages = getOrderedLanguages(available);

  return (
    <div
      role="group"
      aria-label={t.lyricsLanguage}
      style={{
        display: "inline-flex",
        position: "relative",
        borderRadius: "var(--radius-pill)",
        border: "1px solid var(--border)",
        overflow: "hidden",
      }}
    >
      {languages.map((lang) => (
        <button
          key={lang}
          type="button"
          aria-pressed={current === lang}
          onClick={() => onChange(lang)}
          style={{
            position: "relative",
            minHeight: 44,
            padding: "0 16px",
            fontSize: "var(--text-xs)",
            fontWeight: current === lang ? 600 : 400,
            background: current === lang ? "var(--accent)" : "transparent",
            color: current === lang ? "var(--bg-base)" : "var(--text-secondary)",
            border: "none",
            cursor: "pointer",
            transition: "color var(--transition-fast), background var(--transition-fast)",
          }}
        >
          {lang === "hinglish" ? "Hinglish" : "Hindi"}
        </button>
      ))}
    </div>
  );
}
