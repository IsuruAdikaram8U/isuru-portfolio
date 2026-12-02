import type { NextConfig } from "next";

const mediaHeaders = [
  { key: "Content-Disposition", value: "inline" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Robots-Tag", value: "noindex, noimageindex" },
  { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  async headers() {
    return [
      { source: "/images/:path*", headers: mediaHeaders },
      { source: "/certificates/:path*", headers: mediaHeaders },
      {
        source: "/tech/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
      {
        source: "/cv/:path*",
        headers: [{ key: "Content-Disposition", value: "attachment" }],
      },
    ];
  },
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
