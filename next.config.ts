import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Por defecto, Vercel hace que el navegador vuelva a preguntar por estos archivos en cada visita
  headers: async () => [
    {
      source: "/weather-icons/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
    },
    {
      source: "/data/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
