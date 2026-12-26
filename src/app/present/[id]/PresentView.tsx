"use client";

import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Moon, Play, Pause, X } from "lucide-react";
import type { Song, Language } from "@/lib/getSongs";
import { formatSectionLabel, getOrderedSectionEntries } from "@/lib/lyricsSections";
import {
  getOrderedLanguages,
  getStoredDefaultLanguage,
  pickPreferredLanguage,
} from "@/lib/languagePreference";
import LyricsBlock from "@/components/LyricsBlock";
import { useSetlist } from "@/contexts/SetlistContext";
import { useHydrated } from "@/lib/useHydrated";
import { useUIStrings } from "@/lib/uiStrings";

// Lyric sizes in rem. Phones get the first three; laptops and projectors get all five.
const FONT_SIZES = [1.25, 1.75, 2.5, 3.5, 5] as const;
const PHONE_SIZE_COUNT = 3;
const WIDE_DEFAULT_SIZE = 3;
const SIZE_STORAGE_KEY = "vandana-present-size";
const WIDE_QUERY = "(min-width: 900px)";
const SCROLL_SPEEDS = [18, 30, 48] as const; // px per second at the smallest size: slow, medium, fast
const SCROLL_SPEED_LABELS = ["1x", "2x", "3x"] as const;

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getStoredSize(): number | null {
  try {
    const stored = localStorage.getItem(SIZE_STORAGE_KEY);
    const index = stored === null ? NaN : Number(stored);
    return Number.isInteger(index) && index >= 0 && index < FONT_SIZES.length ? index : null;
  } catch {
    return null;
  }
}

export default function PresentView({ song }: { song: Song }) {
  const [languageState, setLanguageState] = useState<{ songId: string; lang: Language } | null>(null);
  const lang =
    languageState && languageState.songId === song.id && song.languages_available.includes(languageState.lang)
      ? languageState.lang
      : pickPreferredLanguage(song.languages_available, song.language_default);
  const setLang = useCallback(
    (nextLang: Language) => setLanguageState({ songId: song.id, lang: nextLang }),
    [song.id],
  );

  // Apply the stored language preference after hydration. Reading
  // localStorage during the first render desyncs server and client markup
  // (the server always renders the song's default language).
  useEffect(() => {
    setLanguageState((prev) => {
      if (prev && prev.songId === song.id) return prev;
      return {
        songId: song.id,
        lang: pickPreferredLanguage(
          song.languages_available,
          getStoredDefaultLanguage(),
          song.language_default,
        ),
      };
    });
  }, [song]);
  const [showControls, setShowControls] = useState(true);
  const { t } = useUIStrings();
  const hydrated = useHydrated();
  const isWide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => false);
  const sizeCount = isWide ? FONT_SIZES.length : PHONE_SIZE_COUNT;
  const [pickedSize, setPickedSize] = useState<number | null>(null);
  const savedSize = pickedSize ?? (hydrated ? getStoredSize() : null);
  const fontIdx = Math.min(savedSize ?? (isWide ? WIDE_DEFAULT_SIZE : 0), sizeCount - 1);
  const fontRem = FONT_SIZES[fontIdx];
  const cycleSize = () => {
    const next = (fontIdx + 1) % sizeCount;
    setPickedSize(next);
    try {
      localStorage.setItem(SIZE_STORAGE_KEY, String(next));
    } catch {
      /* ignore */
    }
  };
  const [autoScroll, setAutoScroll] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1); // default to medium
  const [blanked, setBlanked] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const blankOpenerRef = useRef<HTMLElement | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const { setlist } = useSetlist();

  const sections = song.lyrics[lang] ?? song.lyrics[song.language_default];
  const entries = getOrderedSectionEntries(sections);
  const setlistIndex = setlist.indexOf(song.id);
  const prevSetlistId = setlistIndex > 0 ? setlist[setlistIndex - 1] : null;
  const nextSetlistId = setlistIndex >= 0 && setlistIndex < setlist.length - 1 ? setlist[setlistIndex + 1] : null;

  /* auto-hide controls after 3s, but never while one has keyboard focus */
  const scheduleHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(function hide() {
      if (rootRef.current?.querySelector(".present-bar :focus-visible")) {
        hideTimer.current = setTimeout(hide, 3000);
        return;
      }
      setShowControls(false);
    }, 3000);
  }, []);

  /* Blank screen: remembers a keyboard user's place and gives it back after */
  const blank = useCallback(() => {
    const focused = document.activeElement;
    blankOpenerRef.current = focused instanceof HTMLElement && focused.matches(":focus-visible") ? focused : null;
    setBlanked(true);
    setAutoScroll(false);
  }, []);
  const unblank = useCallback(() => {
    setBlanked(false);
    setShowControls(true);
    blankOpenerRef.current?.focus({ preventScroll: true });
    blankOpenerRef.current = null;
  }, []);

  useEffect(() => {
    if (showControls) scheduleHide();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [showControls, scheduleHide]);

  /* tap to toggle controls (skipped right after a swipe navigation) */
  const handleTap = useCallback(() => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    setShowControls((prev) => !prev);
  }, []);

  /* keyboard: Escape exits, Space toggles controls, arrows walk the setlist,
     B blanks the screen (worship leaders often present from a laptop) */
  const router = useRouter();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (blanked) {
          unblank();
          return;
        }
        window.history.back();
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (SCROLL_KEYS.has(e.key)) setAutoScroll(false);
      // On a focused button or link, Space belongs to that control.
      if (e.key === " " && !(e.target instanceof Element && e.target.closest("button, a"))) {
        e.preventDefault();
        setShowControls((p) => !p);
      }
      if (e.key.toLowerCase() === "b") {
        if (blanked) unblank();
        else blank();
      }
      if (e.key === "ArrowRight" && nextSetlistId) {
        router.push(`/present/${nextSetlistId}`);
      }
      if (e.key === "ArrowLeft" && prevSetlistId) {
        router.push(`/present/${prevSetlistId}`);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, nextSetlistId, prevSetlistId, blanked, blank, unblank]);

  /* swipe horizontally to walk the setlist (touch equivalent of the arrows) */
  const onTouchStartSwipe = useCallback((e: React.TouchEvent) => {
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);
  const onTouchEndSwipe = useCallback(
    (e: React.TouchEvent) => {
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0 && nextSetlistId) {
          didSwipeRef.current = true;
          router.push(`/present/${nextSetlistId}`);
        } else if (dx > 0 && prevSetlistId) {
          didSwipeRef.current = true;
          router.push(`/present/${prevSetlistId}`);
        }
      }
    },
    [router, nextSetlistId, prevSetlistId],
  );

  /* cycle language */
  const cycleLang = useCallback(() => {
    const langs = getOrderedLanguages(song.languages_available);
    if (langs.length < 2) return;
    const i = langs.indexOf(lang);
    setLang(langs[(i + 1) % langs.length]);
  }, [lang, setLang, song.languages_available]);

  /* Auto-scroll moves the page itself, so PageDown and the arrow keys work too.
     Frame-rate independent, and faster at bigger sizes so the pace in lines holds. */
  useEffect(() => {
    if (!autoScroll) return;
    const pxPerSec = SCROLL_SPEEDS[speedIdx] * (fontRem / FONT_SIZES[0]);
    let frame = 0;
    let last = performance.now();
    let position = window.scrollY;
    const tick = (now: number) => {
      // Capped so returning from another tab does not jump ahead.
      const dt = Math.min(Math.max(now - last, 0), 100);
      last = now;
      if (Math.abs(window.scrollY - position) > 4) position = window.scrollY;
      position += (pxPerSec * dt) / 1000;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      // "instant" because the page uses smooth scrolling elsewhere.
      window.scrollTo({ top: Math.min(position, end), behavior: "instant" });
      if (position >= end) {
        setAutoScroll(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [autoScroll, lang, speedIdx, fontRem, song.id]);

  /* scrolling by hand takes over from auto-scroll */
  useEffect(() => {
    if (!autoScroll) return;
    let startY: number | null = null;
    const stop = () => setAutoScroll(false);
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY;
      if (startY !== null && y !== undefined && Math.abs(y - startY) > 10) stop();
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [autoScroll]);

  /* keep the screen awake while projecting (re-acquire when tab refocuses) */
  useEffect(() => {
    type WakeLockSentinelLike = { release: () => Promise<void> };
    let sentinel: WakeLockSentinelLike | null = null;
    let cancelled = false;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
    };
    if (!nav.wakeLock) return;

    const acquire = async () => {
      try {
        sentinel = await nav.wakeLock!.request("screen");
      } catch {
        /* denied (e.g. low battery) - silently continue */
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible" && !cancelled) void acquire();
    };

    void acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      void sentinel?.release().catch(() => {});
    };
  }, []);

  const controlOpacity = showControls ? 1 : 0;
  const controlPointer = showControls ? "auto" : "none";

  return (
    <main
      id="main-content"
      ref={rootRef}
      onClick={handleTap}
      onTouchStart={onTouchStartSwipe}
      onTouchEnd={onTouchEndSwipe}
      style={{
        background: "var(--present-bg)",
        color: "var(--present-text)",
        minHeight: "100dvh",
        position: "relative",
      }}
    >
      {/* Blank screen - for prayer and spontaneous moments */}
      {blanked && (
        <button
          type="button"
          autoFocus
          aria-label={t.resumeLyrics}
          onClick={(e) => {
            e.stopPropagation();
            unblank();
          }}
          onKeyDown={(e) => {
            // Everything behind it is hidden, so focus stays here.
            if (e.key === "Tab") e.preventDefault();
          }}
          style={{ position: "fixed", inset: 0, width: "100%", border: "none", outline: "none", background: "#000", zIndex: 60, cursor: "pointer" }}
        />
      )}
      {/* Screen-reader announcement for auto-scroll state */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" }}
      >
        {autoScroll ? t.scrollOn : ""}
      </div>

      {/* ── Top bar ── */}
      <div
        className="present-bar"
        onFocus={() => setShowControls(true)}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          padding: "10px 16px",
          paddingTop: "calc(10px + env(safe-area-inset-top, 0px))",
          background: "var(--present-overlay-top)",
          opacity: controlOpacity,
          pointerEvents: controlPointer,
          transition: "opacity var(--transition-fast) ease",
          zIndex: 10,
        }}
      >
        <Link
          href={`/song/${song.id}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 44,
            color: "var(--present-text)",
            textDecoration: "none",
            fontSize: "var(--text-sm)",
            gap: 6,
            flexShrink: 0,
            padding: "0 12px",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <X size={16} aria-hidden="true" /> {t.exit}
        </Link>
        <h1
          style={{
            margin: 0,
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            fontSize: "var(--text-sm)",
            fontWeight: 400,
            opacity: 0.75,
          }}
        >
          {song.title}
        </h1>
        {setlistIndex >= 0 && (
          <span
            style={{
              fontSize: "var(--text-xs)",
              color: "var(--present-control-muted)",
              whiteSpace: "nowrap",
            }}
          >
            {setlistIndex + 1}/{setlist.length}
          </span>
        )}
      </div>

      {/* ── Lyrics (continuous scroll) ── */}
      <div
        lang={lang === "hindi" ? "hi" : "en"}
        style={{
          padding: "5rem 24px 8rem",
          maxWidth: `${Math.max(48, fontRem * 20)}rem`,
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        {entries.map(([key, text]) => (
          <section
            key={key}
            style={{ marginBottom: 36 }}
          >
            <span
              style={{
                display: "block",
                fontSize: "var(--text-xs)",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "var(--present-label)",
                marginBottom: 10,
              }}
            >
              {formatSectionLabel(key)}
            </span>
            <LyricsBlock
              text={text}
              className="present-lyrics-block"
              style={{
                wordBreak: "keep-all",
                overflowWrap: "break-word",
                paddingLeft: 20,
                paddingRight: 20,
                fontSize: `${fontRem}rem`,
                fontFamily: lang === "hindi" ? "var(--font-devanagari), var(--font-body), sans-serif" : undefined,
                lineHeight: lang === "hindi" ? 1.85 : 1.7,
              }}
            />
          </section>
        ))}
      </div>

      {/* ── Bottom controls ── */}
      <div
        className="present-bar"
        onFocus={() => setShowControls(true)}
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          // All seven controls fit one row on a 360px phone.
          gap: "8px clamp(3px, 1.1vw, 14px)",
          padding: "10px 12px",
          paddingBottom: "calc(10px + env(safe-area-inset-bottom, 0px))",
          background: "var(--present-overlay-bottom)",
          opacity: controlOpacity,
          pointerEvents: controlPointer,
          transition: "opacity var(--transition-fast) ease",
          zIndex: 10,
        }}
      >
        {/* Font size toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            cycleSize();
          }}
          aria-label={`A ${t.textSize} ${fontIdx + 1}/${sizeCount}`}
          style={{
            background: "var(--present-control-bg)",
            border: "1px solid var(--present-control-border)",
            borderRadius: "var(--radius-pill)",
            color: "var(--present-text)",
            width: 44,
            height: 44,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: `${0.75 + fontIdx * 0.2}rem`,
            fontWeight: 700,
          }}
        >
          A
        </button>

        {/* Language toggle */}
        {song.languages_available.length > 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              cycleLang();
            }}
            aria-label={`${lang === "hindi" ? "हिं" : "Hi"} ${t.switchLanguage}`}
            style={{
              background: "var(--present-control-bg)",
              border: "1px solid var(--present-control-border)",
              borderRadius: "var(--radius-pill)",
              color: "var(--present-text)",
              width: 44,
              height: 44,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "var(--text-sm)",
              fontWeight: 600,
              textTransform: "uppercase",
            }}
          >
            {lang === "hindi" ? "हिं" : "Hi"}
          </button>
        )}

        {/* Auto-scroll toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setAutoScroll((prev) => !prev);
          }}
          aria-label={autoScroll ? t.stopScroll : t.startScroll}
          style={{
            background: autoScroll ? "color-mix(in srgb, var(--accent) 22%, var(--present-control-bg))" : "var(--present-control-bg)",
            border: autoScroll ? "1px solid color-mix(in srgb, var(--accent) 30%, transparent)" : "1px solid var(--present-control-border)",
            borderRadius: "var(--radius-pill)",
            color: "var(--present-text)",
            width: 44,
            height: 44,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          {/* scroll/play icon */}
          {autoScroll ? (
            <Pause size={16} strokeWidth={2} />
          ) : (
            <Play size={16} fill="currentColor" strokeWidth={0} />
          )}
        </button>

        {/* Blank screen - black out lyrics during prayer */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            blank();
          }}
          aria-label={t.blankScreen}
          style={{
            background: "var(--present-control-bg)",
            border: "1px solid var(--present-control-border)",
            borderRadius: "var(--radius-pill)",
            color: "var(--present-text)",
            width: 44,
            height: 44,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Moon size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>

        {/* Auto-scroll speed (only while scrolling) */}
        {autoScroll && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSpeedIdx((i) => (i + 1) % SCROLL_SPEEDS.length);
            }}
            aria-label={`${SCROLL_SPEED_LABELS[speedIdx]} ${t.scrollSpeed}`}
            style={{
              background: "var(--present-control-bg)",
              border: "1px solid var(--present-control-border)",
              borderRadius: "var(--radius-pill)",
              color: "var(--present-text)",
              minWidth: 44,
              height: 44,
              padding: 0,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "var(--text-sm)",
              fontWeight: 700,
            }}
          >
            {SCROLL_SPEED_LABELS[speedIdx]}
          </button>
        )}

        {setlistIndex >= 0 && (
          <>
            {prevSetlistId ? (
              <Link
                href={`/present/${prevSetlistId}`}
                onClick={(e) => e.stopPropagation()}
                aria-label={t.previousSong}
                style={setlistNavStyle}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </Link>
            ) : (
              <span aria-hidden="true" style={{ ...setlistNavStyle, opacity: 0.35 }}>
                <ChevronLeft size={18} />
              </span>
            )}

            {nextSetlistId ? (
              <Link
                href={`/present/${nextSetlistId}`}
                onClick={(e) => e.stopPropagation()}
                aria-label={t.nextSong}
                style={setlistNavStyle}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </Link>
            ) : (
              <span aria-hidden="true" style={{ ...setlistNavStyle, opacity: 0.35 }}>
                <ChevronRight size={18} />
              </span>
            )}
          </>
        )}
      </div>
    </main>
  );
}

const setlistNavStyle: CSSProperties = {
  background: "var(--present-control-bg)",
  border: "1px solid var(--present-control-border)",
  borderRadius: "var(--radius-pill)",
  color: "var(--present-text)",
  width: 44,
  height: 44,
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};
