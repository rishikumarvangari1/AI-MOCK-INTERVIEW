import type { NextConfig } from "next";

const apiServerUrl = (
  process.env.API_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "")
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    cpus: 1,
  },
  turbopack: {
    root: process.cwd(),
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
    };
    return config;
  },
  async rewrites() {
    if (!apiServerUrl) {
      console.warn(
        "[next.config.ts] API_SERVER_URL / NEXT_PUBLIC_API_URL is unset; skipping /api rewrite."
      );
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${apiServerUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
