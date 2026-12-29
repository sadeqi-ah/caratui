import type { Metadata } from "next"

import { Creator } from "@/components/site/creator"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata({
  title: "Create",
  description:
    "Pick a style, a color, a font and icons, and take them with one command.",
  path: "/create",
  image: "create",
})

export default function CreatePage() {
  return (
    <main className="animate-page-in">
      <h1 className="sr-only">Create your own look</h1>
      <Creator />
    </main>
  )
}
