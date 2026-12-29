import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Holds the place of content while it loads. Give it the size of what it stands
 * for. The text variant takes its height from the text around it, so it only
 * needs a width, and nothing moves when the text arrives.
 */
function Skeleton({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & { variant?: "default" | "text" }) {
  return (
    <span
      data-slot="skeleton"
      data-variant={variant}
      aria-hidden
      className={cn(
        "animate-pulse motion-reduce:animate-none",
        variant === "text"
          ? "flex h-lh max-w-full items-center before:h-[0.75em] before:w-full before:rounded-full before:bg-[var(--skeleton,var(--accent))]"
          : "block shrink-0 rounded-[var(--radius-card,24px)] bg-[var(--skeleton,var(--accent))]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
