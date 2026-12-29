import type { Metadata } from "next"

import { BlockPicture } from "@/components/site/block-picture"
import { ComponentGrid } from "@/components/site/component-grid"
import { OpenOnPress } from "@/components/site/open-on-press"
import { OpenPicture, openPictures } from "@/components/site/open-picture"
import { categories } from "@/docs/categories"
import { components, type DocsPage } from "@/docs/pages"
import { pageMetadata } from "@/lib/site"
import { cn } from "@/lib/utils"

export const metadata: Metadata = pageMetadata({
  title: "Components",
  description: "Every part of Carat, for any app and for wallets.",
  path: "/components",
  image: "components",
})

async function Sample({ name, title, content }: DocsPage) {
  const { default: Example } = await import(`@/examples/${name}`)
  const isLarge = content.large || (content.height ?? 0) > 400

  return (
    <div
      // The transform keeps what is fixed to the screen inside.
      className="example-surface flex h-72 translate-0 justify-center overflow-hidden rounded-3xl"
    >
      {content.picture ? (
        <div className="size-full self-start px-4 pt-4">
          <div className="overflow-hidden rounded-t-2xl">
            <BlockPicture name={name} {...content.picture} />
          </div>
        </div>
      ) : (
        <div className="flex size-full [scrollbar-width:none] items-center-safe justify-center overflow-x-clip overflow-y-auto">
          <div
            className={cn(
              "flex w-full justify-center px-5 py-6",
              isLarge ? "max-w-120 [zoom:0.75]" : "max-w-95 [zoom:0.9]"
            )}
          >
            {openPictures.includes(name) ? (
              <OpenOnPress label={title} picture={<OpenPicture name={name} />}>
                <Example />
              </OpenOnPress>
            ) : content.bare ? (
              // A bar has the edge of the screen on its page, and the middle here.
              <div className="w-full *:data-[slot=bottom-bar]:static">
                <Example />
              </div>
            ) : (
              <Example />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ComponentsPage() {
  const groups = categories.map(({ title, kind, names }) => ({
    title,
    kind,
    cards: components
      .filter(({ name }) => names.includes(name))
      .map((page) => ({
        href: page.href,
        title: page.title,
        sample: <Sample {...page} />,
      })),
  }))

  return (
    <main className="animate-page-in mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
      <ComponentGrid groups={groups}>
        <div className="flex flex-col gap-3">
          <h1 className="text-[2.5rem]/12 font-extrabold">Components</h1>
          <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
            Try them here. Add one at a time, and it brings what it needs.
          </p>
        </div>
      </ComponentGrid>
    </main>
  )
}
