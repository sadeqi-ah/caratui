import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Words with a light that goes over them, while something is on its way. They
 * stay still when people want less motion.
 */
function ShimmerText({
  className,
  active = true,
  ...props
}: React.ComponentProps<"span"> & {
  /** Turn it off once the wait is over. */
  active?: boolean
}) {
  return (
    <span
      data-slot="shimmer-text"
      className={cn(
        "text-muted-foreground",
        active &&
          "motion-safe:animate-[shimmer-text_2s_linear_infinite] motion-safe:bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)] motion-safe:bg-size-[300%_100%] motion-safe:bg-clip-text motion-safe:text-transparent motion-safe:rtl:[animation-direction:reverse] forced-colors:animate-none forced-colors:bg-none forced-colors:text-[CanvasText]",
        className
      )}
      {...props}
    />
  )
}

export { ShimmerText }
