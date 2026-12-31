import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy. Only this site, Vercel analytics, the HighLevel booking calendar, and the
// video players (YouTube no-cookie and Loom, loaded only after Play) are allowed.
// 'unsafe-inline' for scripts is required by Next.js static rendering without per-request nonces.
// Google Tag Manager (GTM-TMHF7F, shared RSN container): GA4, Google Ads remarketing and
// conversions, conversion linker, ZoomInfo. Hosts from Google's tag CSP guide (Dec 30, 2026).
const GOOGLE_SCRIPT = " https://www.googletagmanager.com https://www.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://js.zi-scripts.com blob:";
const GOOGLE_CONNECT = " https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.google.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://pagead2.googlesyndication.com https://td.doubleclick.net https://ad.doubleclick.net https://js.zi-scripts.com https://ws.zoominfo.com";
const GOOGLE_IMG = " https://www.googletagmanager.com https://*.google-analytics.com https://www.google.com https://googleads.g.doubleclick.net https://www.googleadservices.com https://td.doubleclick.net https://ad.doubleclick.net";
const GOOGLE_FRAME = " https://www.googletagmanager.com https://td.doubleclick.net";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com${GOOGLE_SCRIPT}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://i.ytimg.com${GOOGLE_IMG}`,
  "font-src 'self'",
  `connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com${GOOGLE_CONNECT}`,
  `frame-src https://app.razorsharpnetworks.com https://api.leadconnectorhq.com https://link.msgsndr.com https://www.youtube-nocookie.com https://www.loom.com${GOOGLE_FRAME}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Photos and fonts never change at the same URL: cache hard.
      { source: "/photos/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
};

export default nextConfig;
