import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Without this, every page gets all icons of these packages in development.
    // Lucide and Tabler are on the list of Next.js itself.
    optimizePackageImports: ["@phosphor-icons/react", "@remixicon/react"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
