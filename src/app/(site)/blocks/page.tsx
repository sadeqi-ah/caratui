import type { Metadata } from "next"
import Link from "next/link"

import { BlockPicture } from "@/components/site/block-picture"
import { blocks } from "@/docs/pages"

export const metadata: Metadata = {
  title: "Blocks",
  description: "Whole pages with sample data, for wallets and for shops.",
}

export default function BlocksPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
      <header className="flex flex-col gap-3">
        <h1 className="text-[2.5rem]/12 font-extrabold">Blocks</h1>
        <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
          Whole pages with sample data. Add one, then make it yours.
        </p>
      </header>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2">
        {blocks.map((block) => (
          <li
            key={block.name}
            className="group/card relative flex min-w-0 flex-col gap-4"
          >
            <div className="overflow-hidden rounded-[32px] bg-primary-tint px-5 pt-5 sm:px-8 sm:pt-8">
              <BlockPicture name={block.name} className="rounded-t-3xl" />
            </div>
            <div className="flex flex-col gap-1 px-2">
              <h2 className="text-xl/7 font-extrabold">
                <Link
                  href={block.href}
                  className="outline-hidden transition-colors duration-150 group-hover/card:text-link after:absolute after:inset-0 after:rounded-[32px] after:inset-ring-ring focus-visible:after:inset-ring-2"
                >
                  {block.title}
                </Link>
              </h2>
              <p className="text-pretty text-muted-foreground">
                {block.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
