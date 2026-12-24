import * as React from "react"

import { cn } from "@/lib/utils"

/** A key of the keyboard. */
function Kbd({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"kbd"> & { size?: "default" | "sm" }) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-secondary font-sans text-muted-foreground select-none",
        "in-[[role=menu],[role=listbox]]:not-in-data-highlighted:bg-[var(--surface-accent,var(--secondary))] in-data-highlighted:bg-card in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background",
        size === "sm"
          ? "h-5 min-w-5 rounded-[6px] px-1.25 text-xs/4 font-medium"
          : "h-6 min-w-6 rounded-[8px] px-1.75 text-[13px]/[18px] font-bold",
        className
      )}
      {...props}
    />
  )
}

/** Keys to press together. They stay in this order in every language. */
function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      dir="ltr"
      data-slot="kbd-group"
      className={cn("inline-flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
