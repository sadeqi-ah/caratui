import * as React from "react"

import { cn } from "@/lib/utils"

/** Buttons that belong together. Name it with an aria-label. */
function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(
        "flex w-fit max-w-full gap-0.5 *:focus-visible:z-1",
        // Only the outer corners stay round. One button that shrinks would
        // leave a gap, so none of them does.
        orientation === "horizontal"
          ? "items-stretch [&>*]:active:scale-100 [&>:not(:first-child)]:rounded-s-[6px] [&>:not(:last-child)]:rounded-e-[6px]"
          : "flex-col [&>*]:active:scale-100 [&>:first-child]:rounded-t-[var(--radius-card,24px)] [&>:last-child]:rounded-b-[var(--radius-card,24px)] [&>:not(:first-child)]:rounded-t-[6px] [&>:not(:last-child)]:rounded-b-[6px]",
        className
      )}
      {...props}
    />
  )
}

/** Words or a number between the buttons. */
function ButtonGroupText({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="button-group-text"
      className={cn(
        "flex min-w-0 items-center justify-center gap-2 rounded-[var(--radius-control,9999px)] bg-secondary px-4 text-[15px]/5 font-bold whitespace-nowrap text-secondary-foreground tabular-nums [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupText }
