import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { Example, Scene } from "@/components/site/example"
import { PreviewRoot } from "@/components/site/preview-root"
import { pages, scenes } from "@/docs/pages"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { robots: { index: false } }

export function generateStaticParams() {
  return [...pages.map(({ name }) => name), ...scenes].map((name) => ({ name }))
}

// The browser itself would focus these before any code runs, and scroll the page
// around the frame to them.
const noAutofocus = `for (const e of document.querySelectorAll("[autofocus]")) e.removeAttribute("autofocus")`

/** One example and nothing else, for the frames on the other pages. */
export default async function PreviewPage({
  params,
}: PageProps<"/preview/[name]">) {
  const { name } = await params
  if (scenes.includes(name))
    return (
      <PreviewRoot>
        <Scene name={name} />
        <script dangerouslySetInnerHTML={{ __html: noAutofocus }} />
      </PreviewRoot>
    )
  const page = pages.find((page) => page.name === name)
  if (!page) notFound()
  const isExample = !page.content.screen && page.kind !== "Blocks"

  return (
    <PreviewRoot>
      {page.content.bare ? (
        <div className={cn("min-h-dvh", isExample && "example-surface")}>
          <Example name={name} />
        </div>
      ) : (
        <main
          className={cn(
            "flex min-h-dvh flex-col items-center justify-center p-5 sm:p-8",
            isExample ? "example-surface" : "bg-background"
          )}
        >
          <Example name={name} />
        </main>
      )}
      <script dangerouslySetInnerHTML={{ __html: noAutofocus }} />
    </PreviewRoot>
  )
}
