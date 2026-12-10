import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The UI is a fully client-rendered SPA (localStorage, window APIs), so we
  // keep image optimisation simple and ship as a static-friendly app.
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      // The web administration app is a self-contained HTML application
      // published to /public by scripts/sync-static-apps.mjs. This makes it
      // reachable at a clean /web, with direct access and refresh working.
      { source: "/web", destination: "/web/index.html" },
    ];
  },
  async headers() {
    return [
      {
        // Allow the service worker to control the whole scope.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/manifest.webmanifest",
        headers: [{ key: "Content-Type", value: "application/manifest+json" }],
      },
    ];
  },
};

export default nextConfig;
