import type { NextConfig } from "next";

// Enforced Content-Security-Policy (sent as Content-Security-Policy, not -Report-Only).
// Next.js' inline bootstrap/hydration scripts still need 'unsafe-inline'.
// React dev tooling also needs 'unsafe-eval', but production keeps it omitted.
// Next step toward a strict policy: switch script-src to a per-request nonce.
const scriptSrc =
  process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

const CSP = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: https:",
  "connect-src 'self' https://*.supabase.co",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

const nextConfig: NextConfig = {
  turbopack: {},
  allowedDevOrigins: ["127.0.0.1"],
  devIndicators: {
    position: "top-right",
  },
  async headers() {
    return [
      // Keep the old origin usable for installed apps and the client-side
      // favourites/setlist transfer in addressMove.ts, but out of search.
      {
        source: "/:path*",
        has: [{ type: "host", value: "vandanaapp\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "x-vercel-toolbar", value: "0" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "Content-Security-Policy", value: CSP },
        ],
      },
    ];
  },
};

export default nextConfig;
