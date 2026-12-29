"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/carat/ui/hover-card"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/carat/ui/popover"

type Source = {
  title: string
  href: string
  /** The name of the site. The address of the link by default. */
  site?: string
  /** The icon of the site, as an address. Its first letter by default. */
  icon?: string
  /** A few words from it. */
  text?: string
}

const getSite = ({ site, href }: Source) => {
  if (site) return site
  try {
    return new URL(href).hostname.replace(/^www\./, "")
  } catch {
    return href
  }
}

const numberClasses =
  "inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] px-1.5 text-xs/none font-semibold text-[color:var(--primary-tint-foreground,var(--primary))] tabular-nums"

/**
 * A number in the text, right after what comes from the source. It is a link,
 * and shows the source when the pointer rests on it.
 */
function SourceNumber({
  className,
  source,
  children,
  container,
  ...props
}: Omit<React.ComponentProps<"a">, "href"> & {
  source: Source
  /** The number. */
  children: React.ReactNode
  /** Where the card renders. The end of the body by default. */
  container?: React.ComponentProps<typeof HoverCardContent>["container"]
}) {
  const site = getSite(source)

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <a
          data-slot="source-number"
          href={source.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${source.title}, ${site}`}
          className={cn(
            numberClasses,
            "relative mx-0.5 align-[2px] outline-offset-2 outline-ring transition-colors duration-150 hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-inset-y-2.5",
            className
          )}
          {...props}
        >
          {children}
        </a>
      </HoverCardTrigger>
      <HoverCardContent container={container} className="gap-1.5">
        <span className="flex min-w-0 items-center gap-2 text-[13px]/[18px] font-medium text-muted-foreground">
          <SiteIcon source={source} index={0} />
          <span className="truncate">{site}</span>
        </span>
        <span className="text-[15px]/5 font-bold">{source.title}</span>
        {source.text && (
          <span className="line-clamp-3 text-[13px]/[18px] font-medium text-muted-foreground">
            {source.text}
          </span>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}

const siteColors = [
  "bg-primary",
  "bg-[var(--success,var(--foreground))]",
  "bg-[var(--warning,var(--muted-foreground))]",
]

function SiteIcon({ source, index }: { source: Source; index: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs/none font-semibold text-background uppercase",
        source.icon ? "bg-card" : siteColors[index % siteColors.length]
      )}
    >
      {source.icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={source.icon} alt="" className="size-full object-cover" />
      ) : (
        getSite(source)[0]
      )}
    </span>
  )
}

/** All sources of an answer, behind one button under it. */
function Sources({
  className,
  sources,
  children = `${sources.length} ${sources.length === 1 ? "source" : "sources"}`,
  container,
  ...props
}: Omit<React.ComponentProps<"button">, "type"> & {
  sources: Source[]
  /** The text of the button, such as "3 sources". */
  children?: React.ReactNode
  /** Where the list renders. The end of the body by default. */
  container?: React.ComponentProps<typeof PopoverContent>["container"]
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="sources"
          className={cn(
            "relative inline-flex h-8 w-fit shrink-0 cursor-pointer items-center gap-2 rounded-full bg-secondary ps-2 pe-3.5 text-[15px]/5 font-bold text-secondary-foreground outline-offset-2 outline-ring transition-colors duration-150 hover:bg-[var(--secondary-hover,color-mix(in_oklab,var(--secondary)_94%,var(--foreground)))] focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5",
            className
          )}
          {...props}
        >
          <span className="flex -space-x-1.5 rtl:space-x-reverse *:ring-2 *:ring-secondary">
            {sources.slice(0, 3).map((source, index) => (
              <SiteIcon key={source.href} source={source} index={index} />
            ))}
          </span>
          {children}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={typeof children === "string" ? children : "Sources"}
        container={container}
        className="w-88 gap-0 p-1.5"
      >
        <ol className="relative isolate flex min-w-0 flex-col">
          <HoverHighlight
            as="li"
            items="a"
            className="-z-1 rounded-[var(--radius-row,18px)] bg-[var(--surface-accent,var(--accent))]"
          />
          {sources.map((source, index) => (
            <li key={source.href}>
              <a
                href={source.href}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 items-center gap-3 rounded-[var(--radius-row,18px)] px-3 py-2 -outline-offset-2 outline-ring focus-visible:outline-2"
              >
                <span aria-hidden className={numberClasses}>
                  {index + 1}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px]/5 font-bold">
                    {source.title}
                  </span>
                  <span className="truncate text-[13px]/[18px] font-medium text-muted-foreground">
                    {getSite(source)}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </PopoverContent>
    </Popover>
  )
}

export { SourceNumber, Sources, type Source }
