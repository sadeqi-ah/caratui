import * as React from "react"

import { cn } from "@/lib/utils"

// --card-space is the padding and the gap between parts. Items read it too, so
// rows inside a card line up with its title.
function Card({
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  /** Use outline when the page and the card share one color. */
  variant?: "default" | "outline"
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      className={cn(
        "[--card-space:1rem] data-[size=sm]:[--card-space:0.75rem]",
        "flex flex-col gap-(--card-space) overflow-hidden rounded-[var(--radius-card,24px)] bg-card py-(--card-space) text-card-foreground",
        // An outline is painted above the rows, so their hover fill never hides it.
        "data-[variant=outline]:outline data-[variant=outline]:-outline-offset-1 data-[variant=outline]:outline-border",
        // Lists go edge to edge.
        "has-[>[data-slot=item-group]:last-child]:pb-0 [&>[data-slot=card-header]+[data-slot=item-group]]:-mt-3",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-start gap-x-3 gap-y-1 px-(--card-space) has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("min-w-0 text-[17px]/5 font-bold", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "min-w-0 text-[15px]/5 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

// As tall as the title line, so a taller button stays centered on the title.
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-start-1 flex h-5 items-center justify-self-end [&>[data-variant=link]]:-me-1",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "px-(--card-space) text-[15px]/5 font-medium",
        className
      )}
      {...props}
    />
  )
}

// Full-width buttons that may shrink share a row equally, and still keep their
// height when the footer is turned into a column.
function CardFooter({
  className,
  fit = false,
  ...props
}: React.ComponentProps<"div"> & {
  /** Buttons keep their own width, which small ones need to look right. */
  fit?: boolean
}) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2 px-(--card-space)",
        fit
          ? "flex-wrap"
          : "[&>:is(button,a)]:w-full [&>:is(button,a)]:min-w-0 [&>:is(button,a)]:shrink",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
}
