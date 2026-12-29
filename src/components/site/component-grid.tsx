"use client"

import * as React from "react"
import Link from "next/link"

import { Chevron } from "@/components/example-icons"
import type { Kind } from "@/docs/categories"
import { Appear } from "@/components/site/appear"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

export type Card = {
  href: string
  title: string
  sample: React.ReactNode
}

export type CardGroup = { title: string; kind: Kind; cards: Card[] }

const filters = ["All", "Base", "AI", "Messaging", "Wallet"]

/** Examples link to places that this page does not have. */
function stayHere(event: React.MouseEvent) {
  const link = (event.target as Element).closest("a")
  if (link?.getAttribute("href")?.startsWith("#")) event.preventDefault()
}

/** Every component as a card to try, with the title of the page above it. */
export function ComponentGrid({
  groups,
  children,
}: {
  groups: CardGroup[]
  children: React.ReactNode
}) {
  const [filter, setFilter] = React.useState("All")

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        {children}
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList aria-label="Show">
            {filters.map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      {groups.map(({ title, kind, cards }) => (
        <section
          key={title}
          aria-label={title}
          hidden={filter !== "All" && filter !== kind}
          // Plays again each time the filter brings it back.
          className="flex animate-page-in flex-col gap-6 [&[hidden]]:hidden"
        >
          <h2 className="text-[26px]/8.5 font-extrabold">{title}</h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card, index) => (
              <Appear
                as="li"
                key={card.href}
                delay={(index % 3) * 60}
                className="flex min-w-0 flex-col gap-2 [contain-intrinsic-size:auto_21rem] [content-visibility:auto]"
              >
                <div
                  role="group"
                  aria-label={`${card.title}, an example`}
                  onClickCapture={stayHere}
                >
                  {card.sample}
                </div>
                <Link
                  href={card.href}
                  className="flex items-center gap-1 self-start rounded-full px-2 py-1.5 text-[17px]/5 font-semibold outline-hidden transition-colors duration-150 inset-ring-ring hover:text-link focus-visible:inset-ring-2 [&_svg]:size-4 [&_svg]:text-muted-foreground [&_svg]:transition-[translate] [&_svg]:duration-200 hover:[&_svg]:translate-x-1 motion-reduce:[&_svg]:translate-x-0"
                >
                  {card.title}
                  <Chevron />
                </Link>
              </Appear>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
