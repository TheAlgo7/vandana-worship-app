"use client";

import { useRef, type KeyboardEvent } from "react";

export type Option = { value: string; label: string; lang?: string };

/** Segmented radio group: one Tab stop, arrow keys move the selection. */
export default function OptionGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const current = Math.max(0, options.findIndex((option) => option.value === value));

  const onKeyDown = (event: KeyboardEvent) => {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0;
    if (!step) return;
    event.preventDefault();
    const next = (current + step + options.length) % options.length;
    onChange(options[next].value);
    ref.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <div ref={ref} role="radiogroup" aria-label={label} onKeyDown={onKeyDown} style={{ display: "flex", gap: 10 }}>
      {options.map((option, index) => {
        const active = index === current;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            lang={option.lang}
            onClick={() => onChange(option.value)}
            style={{
              flex: 1,
              minHeight: 44,
              padding: "12px 0",
              borderRadius: "var(--radius-md)",
              border: "1px solid",
              borderColor: active ? "var(--accent)" : "var(--border)",
              background: active ? "var(--accent-dim)" : "transparent",
              color: active ? "var(--accent)" : "var(--text-secondary)",
              fontSize: "var(--text-sm)",
              fontWeight: active ? 600 : 400,
              fontFamily: option.lang === "hi" ? "var(--font-devanagari)" : undefined,
              cursor: "pointer",
              transition:
                "border-color var(--transition-fast), background var(--transition-fast), color var(--transition-fast)",
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
