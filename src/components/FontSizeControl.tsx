"use client";

import { useEffect, useState } from "react";
import { useHydrated } from "@/lib/useHydrated";
import { useUIStrings } from "@/lib/uiStrings";

const SIZES = [14, 17, 21] as const; // Small, Medium, Large (px)
const STORAGE_KEY = "vandana-font-size";
const DEFAULT_INDEX = 1;

function getStoredIndex(): number {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw === "0" || raw === "1" || raw === "2" ? Number(raw) : DEFAULT_INDEX;
}

export default function FontSizeControl() {
  const hydrated = useHydrated();
  const { t } = useUIStrings();
  const [picked, setPicked] = useState<number | null>(null);
  const index = picked ?? (hydrated ? getStoredIndex() : DEFAULT_INDEX);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.style.setProperty("--lyrics-size", `${SIZES[index]}px`);
  }, [hydrated, index]);

  const pick = (i: number) => {
    setPicked(i);
    window.localStorage.setItem(STORAGE_KEY, String(i));
  };

  const options = [
    { text: "A-", name: t.sizeSmall },
    { text: "Aa", name: t.sizeMedium },
    { text: "A+", name: t.sizeLarge },
  ];

  return (
    <div role="group" aria-label={t.lyricsFontSize} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      {options.map(({ text, name }, i) => {
        const active = index === i;
        return (
          <button
            key={text}
            type="button"
            onClick={() => pick(i)}
            aria-pressed={active}
            aria-label={`${text} ${name}`}
            style={{
              width: 44,
              height: 44,
              borderRadius: "var(--radius-pill)",
              border: "1px solid",
              borderColor: active ? "var(--accent)" : "var(--border)",
              background: active ? "var(--accent)" : "transparent",
              color: active ? "var(--bg-base)" : "var(--text-primary)",
              fontSize: i === 2 ? "var(--text-sm)" : "var(--text-xs)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 600,
            }}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}
