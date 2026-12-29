import type { Metadata } from "next"

import { ThemeBuilder } from "@/components/site/theme-builder"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata({
  title: "Themes",
  description: "Pick a color, a font and icons, and take them with you.",
  path: "/themes",
  image: "themes",
})

export default function ThemesPage() {
  return (
    <main className="animate-page-in mx-auto w-full max-w-7xl px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
      <header className="flex flex-col gap-3 pb-10">
        <h1 className="text-[2.5rem]/12 font-extrabold">Themes</h1>
        <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
          Pick a color, a font and icons. Every component follows, in light and
          in dark.
        </p>
      </header>
      <ThemeBuilder />
    </main>
  )
}
