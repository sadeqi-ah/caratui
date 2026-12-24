import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Example, Scene } from "@/components/site/example"
import { PreviewRoot } from "@/components/site/preview-root"
import { pages, scenes } from "@/docs/pages"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { robots: { index: false } }

// Each page is built ahead whole, so there is nothing to show before it.
export const instant = false

export function generateStaticParams() {
  return [...pages.map(({ name }) => name), ...scenes].map((name) => ({ name }))
}

/** One example and nothing else, for the frames on the other pages. */
export default async function PreviewPage({
  params,
}: PageProps<"/preview/[name]">) {
  const { name } = await params
  if (scenes.includes(name))
    return (
      <PreviewRoot>
        <Scene name={name} />
      </PreviewRoot>
    )
  const page = pages.find((page) => page.name === name)
  if (!page) notFound()
  const { onPage, bare } = page.content

  return (
    <PreviewRoot>
      {bare ? (
        <Example name={name} />
      ) : (
        <main
          data-surface={onPage ? undefined : "card"}
          className={cn(
            "flex min-h-dvh flex-col items-center justify-center p-5 sm:p-8",
            onPage ? "bg-background" : "bg-card"
          )}
        >
          <Example name={name} />
        </main>
      )}
    </PreviewRoot>
  )
}
