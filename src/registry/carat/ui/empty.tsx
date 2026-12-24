import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Fills a place that has nothing to show yet. Say what will be here, and give
 * one small button that gets people there.
 */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-col items-center gap-4 px-6 py-10 text-center text-balance",
        className
      )}
      {...props}
    />
  )
}

/** An icon in a circle. */
function EmptyMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-media"
      aria-hidden
      className={cn(
        "flex size-16 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-7",
        className
      )}
      {...props}
    />
  )
}

/** Keeps the title and the description close together. */
function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-80 min-w-0 flex-col items-center gap-1", className)}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="empty-title"
      className={cn("text-[17px]/5 font-bold", className)}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "text-[15px]/5 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle }
