"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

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
  { href: "/themes", label: "Themes" },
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

  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label="Dark theme"
      aria-pressed={dark}
      onClick={() => setDark(!dark)}
      className="[&_svg]:size-5"
    >
      <Moon />
    </Button>
  )
}
