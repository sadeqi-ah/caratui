"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { flushSync } from "react-dom"

import { Moon } from "@/components/example-icons"
import { Logo } from "@/components/site/logo"
import { SiteSearch } from "@/components/site/site-search"
import { groupLinks } from "@/docs/group-links"
import type { PageLink } from "@/docs/pages"
import { useDarkTheme } from "@/lib/theme"
import { Button } from "@/registry/carat/ui/button"
import {
  TopNav,
  TopNavActions,
  TopNavLink,
  TopNavLinks,
  TopNavMore,
} from "@/registry/carat/ui/top-nav"

const sections = [
  { href: "/docs/install", label: "Docs" },
  { href: "/components", label: "Components" },
  { href: "/blocks", label: "Blocks" },
  { href: "/create", label: "Create" },
]

export function SiteHeader({ links }: { links: PageLink[] }) {
  const pathname = usePathname()

  return (
    <TopNav
      brand={
        <Link href="/">
          <Logo />
        </Link>
      }
    >
      <TopNavLinks>
        {sections.map(({ href, label }) => (
          <TopNavLink key={href} asChild active={pathname.startsWith(href)}>
            <Link href={href}>{label}</Link>
          </TopNavLink>
        ))}
        <TopNavMore>
          {groupLinks(links).map(([group, links]) => (
            <li key={group}>
              <h2 className="px-3 pt-8 pb-1 text-xl/7 font-extrabold">
                {group}
              </h2>
              <ul>
                {links.map((link) => (
                    <TopNavLink
                      key={link.href}
                      asChild
                      active={pathname === link.href}
                      className="text-base/5 font-medium text-muted-foreground"
                    >
                      <Link href={link.href}>{link.title}</Link>
                    </TopNavLink>
                ))}
              </ul>
            </li>
          ))}
        </TopNavMore>
      </TopNavLinks>
      <TopNavActions>
        <SiteSearch links={links} />
        <ThemeButton />
      </TopNavActions>
    </TopNav>
  )
}

function ThemeButton() {
  const [dark, setDark] = useDarkTheme()

  // The new theme grows out of the button, where the browser can do that.
  const change = async (button: Element) => {
    if (
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return setDark(!dark)
    const { x, y, width, height } = button.getBoundingClientRect()
    const [left, top] = [x + width / 2, y + height / 2]
    const radius = Math.hypot(
      Math.max(left, window.innerWidth - left),
      Math.max(top, window.innerHeight - top)
    )
    const root = document.documentElement
    root.style.setProperty(
      "--old-background",
      getComputedStyle(document.body).backgroundColor
    )
    const transition = document.startViewTransition(() =>
      flushSync(() => setDark(!dark))
    )
    try {
      await transition.ready
    } catch {
      // It was skipped, such as by a second press. The theme changed anyway.
      return
    }
    root.animate(
      {
        clipPath: [0, radius].map(
          (size) => `circle(${size}px at ${left}px ${top}px)`
        ),
      },
      {
        duration: 550,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    )
  }

  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label="Dark theme"
      aria-pressed={dark}
      onClick={(event) => change(event.currentTarget)}
      className="[&_svg]:size-5"
    >
      <Moon />
    </Button>
  )
}
