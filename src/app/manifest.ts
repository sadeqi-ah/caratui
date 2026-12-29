import type { MetadataRoute } from "next"

import { siteDescription, siteName, urlOf } from "@/lib/site"

export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteName,
    short_name: siteName,
    description: siteDescription,
    start_url: urlOf("/"),
    display: "browser",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [
      { src: urlOf("/icon.svg"), type: "image/svg+xml", sizes: "any" },
      { src: urlOf("/apple-icon.png"), type: "image/png", sizes: "180x180" },
    ],
  }
}
