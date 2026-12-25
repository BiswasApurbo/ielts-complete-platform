import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is static HTML plus client code: there is no backend.
  reactStrictMode: true,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
