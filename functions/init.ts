import { parsePreset, presetItem } from "../src/lib/preset"

/**
 * Runs on Cloudflare Pages, beside the files of the site. It answers
 * `shadcn init --preset "<site>/init?style=opal"` with the look in the link.
 */
export function onRequestGet({ request }: { request: Request }) {
  const { origin, searchParams } = new URL(request.url)
  return Response.json(presetItem(parsePreset(searchParams), origin), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  })
}
