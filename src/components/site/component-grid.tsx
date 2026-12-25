"use client"

import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

export type Card = {
  href: string
  title: string
  group: string
  sample: React.ReactNode
}

const filters = ["All", "Base", "AI", "Wallet"]

/** Every component as a card, with the title of the page above it. */
export function ComponentGrid({
  cards,
  children,
}: {
  cards: Card[]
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
      {filters.slice(1).map((group) => (
        <section
          key={group}
          aria-label={group}
          hidden={filter !== "All" && filter !== group}
          className="flex flex-col gap-6 [&[hidden]]:hidden"
        >
          <h2 className="text-[26px]/8.5 font-extrabold">{group}</h2>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-8 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {cards
              .filter((card) => card.group === group)
              .map((card) => (
                <li
                  key={card.href}
                  className="group/card relative flex min-w-0 flex-col gap-3 [contain-intrinsic-size:auto_15rem] [content-visibility:auto]"
                >
                  {card.sample}
                  <Link
                    href={card.href}
                    className={cn(
                      "ps-2 text-[17px]/5 font-semibold outline-hidden transition-colors duration-150 group-hover/card:text-link",
                      // The whole card is the link.
                      "after:absolute after:inset-0 after:rounded-3xl after:inset-ring-ring focus-visible:after:inset-ring-2"
                    )}
                  >
                    {card.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  )
}
