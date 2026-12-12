import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";
import { securityHeaders } from "./app/lib/security";
import { buildHome } from "./scripts/build-home";

const nextConfig: NextConfig = {
  devIndicators: false,
  // These headers are constant. Serve cached pages without invoking a proxy.
  async headers() {
    return [{
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
      headers: Object.entries(securityHeaders).map(([key, value]) => ({ key, value })),
    }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "media.licdn.com",
        port: "",
      },
    ],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  },
  experimental: {
    // Keep HMR, but avoid replaying stale routing data when starting dev.
    turbopackFileSystemCacheForDev: false,
    optimizePackageImports: ["lucide-react"],
  },
};

export default async function config(phase: string): Promise<NextConfig> {
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    await buildHome();
  }
  return nextConfig;
}
