"use client"

import * as React from "react"

import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"

export type Section = { id: string; title: string }

/** Beside the page, and says which part is being read. */
export function Contents({ sections }: { sections: Section[] }) {
  const [active, setActive] = React.useState<string>()

  React.useEffect(() => {
    const update = () => {
      const passed = sections.filter(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        return top !== undefined && top < 160
      })
      // The last parts may be too short to ever reach the top.
      const isEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      setActive((isEnd ? sections : passed).at(-1)?.id)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [sections])

  return (
    <nav
      aria-label="On this page"
      className="sticky top-16 hidden h-fit w-49 shrink-0 pt-12 xl:block"
    >
      <h2 className="pb-2 text-[15px]/5 font-medium text-muted-foreground">
        On this page
      </h2>
      <ul>
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              className="block rounded-lg py-1.5 text-[13px]/[18px] font-medium text-muted-foreground outline-ring transition-colors duration-150 hover:text-foreground focus-visible:outline-2 aria-[current]:font-bold aria-[current]:text-link"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** The same in a menu, where there is no room beside the page. */
export function ContentsMenu({ sections }: { sections: Section[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="secondary" className="self-start xl:hidden">
          On this page
          <IconPlaceholder
            hugeicons="ArrowDown01Icon"
            lucide="ChevronDownIcon"
            tabler="IconChevronDown"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
            aria-hidden
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {sections.map(({ id, title }) => (
          <DropdownMenuItem key={id} asChild>
            <a href={`#${id}`}>{title}</a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
