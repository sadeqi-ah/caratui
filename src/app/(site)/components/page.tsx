import type { Metadata } from "next"

import { BlockPicture } from "@/components/site/block-picture"
import { ComponentGrid } from "@/components/site/component-grid"
import { OpenPicture, openPictures } from "@/components/site/open-picture"
import { components } from "@/docs/pages"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Components",
  description: "Every part of Carat, for any app and for wallets.",
}

export default async function ComponentsPage() {
  const cards = await Promise.all(
    components.map(async ({ name, href, title, group, content }) => {
      const { default: Example } = await import(`@/examples/${name}`)
      // Large ones are made smaller to fit in the card.
      const isLarge = content.onPage || (content.height ?? 0) > 400
      return {
        href,
        title,
        group,
        sample: (
          <div
            inert
            aria-hidden
            data-surface={content.onPage ? undefined : "card"}
            className={cn(
              // The transform keeps what is fixed to the screen inside.
              "flex h-50 translate-0 items-center-safe justify-center overflow-hidden rounded-3xl",
              content.onPage ? "bg-primary-tint" : "bg-card"
            )}
          >
            {content.picture ? (
              <div className="size-full px-3 pt-3">
                <div className="overflow-hidden rounded-t-2xl">
                  <BlockPicture name={name} {...content.picture} />
                </div>
              </div>
            ) : openPictures.includes(name) ? (
              <OpenPicture name={name} />
            ) : (
              <div
                className={cn(
                  "flex shrink-0 justify-center",
                  isLarge ? "w-110 py-8 [zoom:0.6]" : "w-80 py-5 [zoom:0.8]"
                )}
              >
                {content.bare ? (
                  <div className="w-full overflow-hidden rounded-3xl bg-background">
                    <Example />
                  </div>
                ) : (
                  <Example />
                )}
              </div>
            )}
          </div>
        ),
      }
    })
  )

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
      <ComponentGrid cards={cards}>
        <div className="flex flex-col gap-3">
          <h1 className="text-[2.5rem]/12 font-extrabold">Components</h1>
          <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
            Small parts. Add one at a time, and it brings what it needs.
          </p>
        </div>
      </ComponentGrid>
    </main>
  )
}
