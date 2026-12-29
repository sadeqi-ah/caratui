"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { groupLinks } from "@/docs/group-links"
import type { PageLink } from "@/docs/pages"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"

/** Every page, beside the page itself. Phones have it in the menu instead. */
export function DocsSidebar({ links }: { links: PageLink[] }) {
  const pathname = usePathname()
  const ref = React.useRef<HTMLElement>(null)

  // Shows where you are in the long list, without moving the page.
  React.useEffect(() => {
    const nav = ref.current
    const active = nav?.querySelector<HTMLElement>("[aria-current=page]")
    if (!nav || !active) return
    const [outer, inner] = [nav, active].map((element) =>
      element.getBoundingClientRect()
    )
    if (inner.top < outer.top || inner.bottom > outer.bottom)
      nav.scrollTop += inner.top - outer.top - outer.height / 2
  }, [pathname])

  return (
    <nav
      ref={ref}
      aria-label="Pages"
      className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 [scrollbar-width:none] overflow-y-auto overscroll-contain pt-8 pb-10 lg:block"
    >
      <div className="group/pages relative isolate flex flex-col gap-8">
        <BlobIndicator
          active="a[aria-current=page]"
          items="a"
          className="-z-1 bg-primary-soft"
        />
        <HoverHighlight items="a:not([aria-current=page])" className="-z-1" />
        {groupLinks(links).map(([group, links]) => (
          <section key={group}>
            <h2 className="px-3 pb-2 text-base/5 font-extrabold">
              {group}
            </h2>
            <ul className="flex flex-col gap-0.5">
              {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={pathname === link.href ? "page" : undefined}
                      className="flex h-8 items-center rounded-full px-3 text-[15px]/5 font-medium text-muted-foreground outline-hidden transition-colors duration-150 inset-ring-ring hover:text-foreground focus-visible:inset-ring-2 group-not-data-indicator/pages:aria-[current=page]:bg-primary-soft aria-[current=page]:font-bold aria-[current=page]:text-primary-soft-foreground"
                    >
                      {link.title}
                    </Link>
                  </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  )
}
