import * as React from "react"

import { cn } from "@/lib/utils"
import { inputFill, onFieldColors } from "@/registry/carat/ui/input"

/** What people can ask next. Two to four are enough. */
function Suggestions({
  className,
  "aria-label": label = "Suggestions",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="suggestions"
      role="group"
      aria-label={label}
      className={cn("flex min-w-0 flex-wrap gap-2", className)}
      {...props}
    />
  )
}

/** A few words. Pressing it sends them. */
function Suggestion({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="suggestion"
      className={cn(
        "relative min-h-9 max-w-full cursor-pointer rounded-[var(--radius-row,18px)] bg-[var(--primary-soft,color-mix(in_oklab,var(--primary)_12%,transparent))] px-4 py-2 text-start text-[15px]/5 font-bold text-[color:var(--primary-soft-foreground,var(--primary))] outline-offset-2 outline-ring select-none",
        "transition-[background-color,scale] duration-150 hover:bg-[var(--primary-soft-hover,color-mix(in_oklab,var(--primary)_20%,transparent))] focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-40 motion-safe:active:scale-97 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1",
        className
      )}
      {...props}
    />
  )
}

/** A larger one with an icon, for a chat that has not started yet. */
function SuggestionCard({
  className,
  icon,
  description,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  icon?: React.ReactNode
  description?: React.ReactNode
}) {
  return (
    <button
      type="button"
      data-slot="suggestion-card"
      className={cn(
        "flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-[calc(var(--radius-card,24px)-4px)] px-3 py-2.5 text-start text-foreground outline-offset-2 outline-ring select-none",
        "transition-[scale] duration-150 focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-40 motion-safe:active:scale-98",
        inputFill,
        onFieldColors,
        className
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))] [&_svg]:size-5"
        >
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-px">
        <span className="text-[15px]/5 font-bold">{children}</span>
        {description && (
          <span className="text-[13px]/[18px] font-medium text-muted-foreground">
            {description}
          </span>
        )}
      </span>
    </button>
  )
}

export { Suggestion, SuggestionCard, Suggestions }
