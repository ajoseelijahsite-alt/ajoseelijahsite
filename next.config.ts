import type { NextConfig } from "next";

// Scripts and styles: 'unsafe-inline' is required by Next.js's inline bootstrap
// scripts unless every page is rendered per request with a nonce. Everything
// else stays locked down to this site, uploaded images (Neon storage or Vercel
// Blob) and the
// Meta Pixel (only loaded when a pixel ID is set in the admin).
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "connect-src 'self' https://*.public.blob.vercel-storage.com https://vercel.com https://*.vercel-storage.com https://www.facebook.com https://connect.facebook.net",
  "font-src 'self' data:",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://*.neon.tech https://www.facebook.com",
  "object-src 'none'",
  "script-src 'self' 'unsafe-inline' https://connect.facebook.net" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.aws.neon.tech" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
    qualities: [75, 85],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  async redirects() {
    return [
      { source: "/book-sales.html", destination: "/book", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/money", destination: "/packages", permanent: false },
      { source: "/offers", destination: "/packages", permanent: false },
    ];
  },
};

export default nextConfig;
