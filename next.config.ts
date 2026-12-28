import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Mail HTML is shown in a srcdoc frame; this stops it redirecting that frame
  // to another site.
  headers: async () => [
    {
      source: "/:path*",
      headers: [{ key: "Content-Security-Policy", value: "frame-src 'none'" }],
    },
  ],
  cacheComponents: true,
  partialPrefetching: true,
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
