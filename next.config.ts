import type { NextConfig } from "next"

import { basePath } from "./src/lib/base-path"

const nextConfig: NextConfig = {
  // Every page is built ahead, so any host for files can serve the site.
  output: "export",
  basePath,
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
