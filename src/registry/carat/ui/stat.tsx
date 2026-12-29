import * as React from "react"

import { cn } from "@/lib/utils"

/** One number, what it is, and how it changed. */
function Stat({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="stat"
      data-surface="card"
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-[var(--radius-card,24px)] bg-card px-5 py-4 text-[13px]/[18px] font-medium text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

function StatLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="stat-label"
      className={cn("truncate text-muted-foreground", className)}
      {...props}
    />
  )
}

function StatValue({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="stat-value"
      className={cn(
        "truncate text-[30px]/9 font-extrabold tabular-nums",
        className
      )}
      {...props}
    />
  )
}

/** Text around it explains the change, such as "since November". */
function StatChange({
  className,
  tone = "neutral",
  ...props
}: React.ComponentProps<"span"> & {
  /** Is the change good or bad? Fewer refunds are good. */
  tone?: "good" | "bad" | "neutral"
}) {
  return (
    <span
      data-slot="stat-change"
      data-tone={tone}
      className={cn(
        "font-semibold tabular-nums",
        tone === "good" && "text-[color:var(--success,var(--foreground))]",
        tone === "bad" && "text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

function StatDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="stat-description"
      className={cn("truncate text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Stat, StatChange, StatDescription, StatLabel, StatValue }
