"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Search } from "@/components/example-icons"
import type { PageLink } from "@/docs/pages"
import { Button } from "@/registry/carat/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandEmptyTitle,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/registry/carat/ui/command"

const isComponent = (link: PageLink) =>
  ["Base", "AI", "Messaging", "Wallet"].includes(link.kind)

/** Finds any page. ⌘K or Ctrl K opens it from anywhere. */
export function SiteSearch({ links }: { links: PageLink[] }) {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")
  const router = useRouter()

  // Descriptions only help where no title does. "sw" is Switch and Swap, and
  // not also all that mentions an answer.
  const text = search.trim().toLowerCase()
  const isTitle = links.some((link) => link.title.toLowerCase().includes(text))

  const group = (heading: string, items: PageLink[]) => (
    <CommandGroup heading={heading}>
      {items.map((link) => (
        <CommandItem
          key={link.href}
          value={link.title}
          keywords={
            isTitle
              ? [link.name]
              : [link.name, link.group, link.description]
          }
          onSelect={() => {
            setOpen(false)
            router.push(link.href)
          }}
        >
          {link.title}
          {isComponent(link) && (
            <CommandShortcut className="pointer-coarse:block">
              {link.group}
            </CommandShortcut>
          )}
        </CommandItem>
      ))}
    </CommandGroup>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-10 w-58 cursor-pointer items-center gap-2 rounded-full bg-field-page px-3.5 text-[15px]/5 font-medium text-muted-foreground outline-hidden transition-colors duration-150 inset-ring-ring hover:text-foreground focus-visible:inset-ring-2 lg:flex [&_svg]:size-5"
      >
        <Search />
        Search
        <kbd className="ms-auto font-sans text-[13px]/4">⌘K</kbd>
      </button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Search"
        onClick={() => setOpen(true)}
        className="lg:hidden [&_svg]:size-5"
      >
        <Search />
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        shortcut="k"
        label="Search the site"
      >
        <Command>
          <CommandInput
            aria-label="Search the site"
            placeholder="Search pages and components"
            onInput={(event) => setSearch(event.currentTarget.value)}
          />
          <CommandList>
            {group(
              "Start",
              links.filter((link) => link.kind === "Start")
            )}
            {group(
              "Components",
              links.filter(isComponent)
            )}
            {group(
              "Blocks",
              links.filter((link) => link.kind === "Blocks")
            )}
          </CommandList>
          <CommandEmpty>
            <CommandEmptyTitle>Nothing found</CommandEmptyTitle>
            Try another word, such as “list” or “address”.
          </CommandEmpty>
        </Command>
      </CommandDialog>
    </>
  )
}
