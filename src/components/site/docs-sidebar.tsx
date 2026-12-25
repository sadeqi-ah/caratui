"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import type { PageLink } from "@/docs/pages"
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
      <div className="relative isolate flex flex-col gap-6">
        <HoverHighlight items="a:not([aria-current=page])" className="-z-1" />
        {(["Start", "Base", "AI", "Wallet", "Blocks"] as const).map((group) => (
          <section key={group}>
            <h2 className="px-3 pb-1.5 text-[15px]/5 font-medium text-muted-foreground">
              {group}
            </h2>
            <ul className="flex flex-col gap-1">
              {links
                .filter((link) => link.group === group)
                .map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={pathname === link.href ? "page" : undefined}
                      className="flex h-9 items-center rounded-full px-3 text-[15px]/5 font-medium text-muted-foreground outline-hidden transition-colors duration-150 inset-ring-ring hover:text-foreground focus-visible:inset-ring-2 aria-[current=page]:bg-primary-soft aria-[current=page]:font-bold aria-[current=page]:text-primary-soft-foreground"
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
