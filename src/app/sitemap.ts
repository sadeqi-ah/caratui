import type { MetadataRoute } from "next"

import { links } from "@/docs/pages"
import { urlOf } from "@/lib/site"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/components", "/blocks", ...links.map(({ href }) => href)].map(
    (path) => ({ url: urlOf(path) })
  )
}
