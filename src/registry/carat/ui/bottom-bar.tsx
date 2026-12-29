"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { BadgeCount, BadgeDot } from "@/registry/carat/ui/badge"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"

/**
 * The main places of an app, floating above a phone's page. It has room for
 * three to five. Give the page about 7rem of padding at its end, and use a
 * TopNav or a Sidebar where the screen is wide.
 */
function BottomBar({
  className,
  children,
  ...props
}: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="bottom-bar"
      aria-label="Main"
      className={cn(
        "fixed inset-x-4 bottom-[max(1rem,calc(var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px))+0.25rem))] z-40 mx-auto max-w-md rounded-[calc(var(--radius-card,24px)+8px)] bg-popover p-1 text-popover-foreground [backdrop-filter:var(--glass,none)] shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12)),inset_0_1px_0_var(--glass-edge,transparent),inset_0_0_0_1px_var(--glass-rim,transparent)]",
        className
      )}
      {...props}
    >
      <div data-slot="bottom-bar-list" className="group/bottom-bar relative flex">
        <BlobIndicator
          active="[aria-current=page]"
          items="[data-slot=bottom-bar-item]"
          className="rounded-[calc(var(--radius-card,24px)+4px)]"
        />
        {children}
      </div>
    </nav>
  )
}

/** Use asChild with the link of your router. */
function BottomBarItem({
  className,
  asChild = false,
  active = false,
  icon,
  badge,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  active?: boolean
  icon: React.ReactNode
  /** True shows a dot, a number shows a count. Say it in an aria-label too. */
  badge?: boolean | number
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="bottom-bar-item"
      aria-current={active ? "page" : undefined}
      {...(!asChild && { type: "button" as const })}
      className={cn(
        "relative flex h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[calc(var(--radius-card,24px)+4px)] px-1 text-center text-xs/4 font-semibold whitespace-nowrap text-muted-foreground select-none",
        "transition-[color] duration-150 ease-linear hover:text-foreground aria-[current=page]:text-[color:var(--primary-tint-foreground,var(--primary))]",
        "group-not-data-indicator/bottom-bar:aria-[current=page]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
        "inset-ring-ring outline-hidden focus-visible:inset-ring-2",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className="relative [&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-6"
      >
        {icon}
        {typeof badge === "number" ? (
          <BadgeCount
            count={badge}
            className="absolute start-3.5 -top-1.5 h-4 min-w-4 px-1 text-[10px]/3 font-bold"
          />
        ) : (
          badge && <BadgeDot className="absolute -end-0.5 -top-0.5" />
        )}
      </span>
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

export { BottomBar, BottomBarItem }
