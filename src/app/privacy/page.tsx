import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

const BASE_URL = "https://vandana.thealgothrim.com";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What the Vandana worship lyrics app keeps on your phone, what reaches our server, and how to remove it. No account, no ads, no tracking.",
  alternates: { canonical: `${BASE_URL}/privacy` },
};

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "What stays on your phone",
    body: [
      "Your favourites, setlist, recently opened songs, language, text size and theme are saved only on your phone or computer. We cannot see them. Songs you open are also saved there so they work without internet.",
      "To remove all of it, clear the app's storage in your phone settings, or clear the site data in your browser.",
    ],
  },
  {
    heading: "If you turn on notifications",
    body: [
      "Notifications are off until you turn them on in Settings. When you do, your browser gives us a notification address and its keys, and we save them in our database (Supabase) so we can send you the daily verse. They do not contain your name, phone number or email.",
      "Turn notifications off in Settings and we delete them.",
    ],
  },
  {
    heading: "What our website host sees",
    body: [
      "The app is served by Vercel. Like any website host, it receives your IP address, browser type and the page you asked for, and uses them to deliver the page and keep the service safe.",
    ],
  },
  {
    heading: "What we do not do",
    body: [
      "There is no account to create. There are no ads and no analytics. We do not sell your information or share it with advertisers. The app never asks for your location, contacts, camera or microphone.",
    ],
  },
  {
    heading: "Children",
    body: [
      "Vandana is made for churches and families and does not ask anyone, including children, for personal details.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div
      style={{
        background: "var(--bg-base)",
        color: "var(--text-primary)",
        minHeight: "100vh",
        paddingBottom: 48,
      }}
    >
      <header
        className="page-sticky-header"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          padding: "16px 20px",
          background: "var(--bg-base)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <h1 style={{ fontSize: "var(--text-lg)", fontWeight: 600, letterSpacing: "-0.01em" }}>
          Privacy
        </h1>
      </header>

      <main id="main-content" style={{ padding: "32px 20px", maxWidth: "40rem" }}>
        <p style={{ fontSize: "var(--text-base)", lineHeight: 1.75, color: "var(--text-secondary)", marginBottom: 32 }}>
          Vandana is a free worship lyrics app made by Gaurav Kumar, The Algothrim. This page covers
          the website and the Android app. Last updated 26 December 2026.
        </p>

        {SECTIONS.map(({ heading, body }) => (
          <section key={heading} style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: 8 }}>{heading}</h2>
            {body.map((text) => (
              <p
                key={text}
                style={{ fontSize: "var(--text-base)", lineHeight: 1.75, color: "var(--text-secondary)", marginBottom: 12 }}
              >
                {text}
              </p>
            ))}
          </section>
        ))}

        <section style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: 8 }}>
            Questions, or a song you own
          </h2>
          <p style={{ fontSize: "var(--text-base)", lineHeight: 1.75, color: "var(--text-secondary)" }}>
            Write to{" "}
            <a
              href="mailto:gaurav@thealgothrim.com"
              style={{ color: "var(--accent)", fontWeight: 500, textDecoration: "underline", textUnderlineOffset: 3 }}
            >
              gaurav@thealgothrim.com
            </a>
            . If you wrote or own a song and want it corrected or removed, tell us its name and we will do it.
          </p>
        </section>

        <Link
          href="/app"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            minHeight: 44,
            fontSize: "var(--text-sm)",
            fontWeight: 500,
            color: "var(--accent)",
            textDecoration: "none",
          }}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Back to song library
        </Link>
      </main>
    </div>
  );
}
