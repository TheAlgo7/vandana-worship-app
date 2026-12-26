"use client";

import SongCardSkeleton from "@/components/SongCardSkeleton";
import { useUIStrings } from "@/lib/uiStrings";

/** Shown while the shared song list loads, or when it cannot be reached. */
export default function LibraryStatus({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  const { t } = useUIStrings();

  return (
    <main id="main-content" className="page-list-main" style={{ padding: "20px 20px", paddingBottom: "calc(var(--nav-clearance) + 16px)", margin: "0 auto" }}>
      {failed ? (
        <div role="alert" style={{ padding: "48px 0", textAlign: "center" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-sm)", marginBottom: 16 }}>
            {t.libraryLoadFailed}
          </p>
          <button
            type="button"
            onClick={onRetry}
            style={{ minHeight: 44, padding: "0 20px", borderRadius: "var(--radius-pill)", border: "1px solid var(--border)", background: "var(--bg-surface)", color: "var(--text-primary)", fontSize: "var(--text-sm)", fontWeight: 600, cursor: "pointer" }}
          >
            {t.tryAgain}
          </button>
        </div>
      ) : (
        Array.from({ length: 5 }, (_, i) => <SongCardSkeleton key={i} />)
      )}
    </main>
  );
}
