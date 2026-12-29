"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { PrivateAmount } from "@/registry/carat/components/amount-visibility"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"
import { Skeleton } from "@/registry/carat/ui/skeleton"

const panelClasses =
  "relative flex min-w-0 flex-col rounded-[var(--radius-card,24px)] bg-card p-1.5 text-card-foreground"
const rowClasses =
  "relative flex min-h-15.5 w-full min-w-0 items-center gap-3 rounded-[var(--radius-row,18px)] px-2.5 py-2 text-start"

/** The tokens someone has. To pick one of them, use a TokenList. */
function AssetList({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="asset-list"
      role="group"
      className={cn(panelClasses, className)}
      {...props}
    >
      <RowHighlight />
      {children}
    </div>
  )
}

/** A button that opens the token, or a link with asChild. Start with an Avatar. */
function Asset({
  className,
  asChild = false,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const [highlighted, setHighlighted] = React.useState(false)
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      {...(!asChild && { type: "button" as const })}
      data-slot="asset"
      data-highlighted={highlighted ? "" : undefined}
      className={cn(
        rowClasses,
        "cursor-pointer outline-offset-[-2px] outline-ring select-none focus-visible:outline-2 active:bg-accent",
        className
      )}
      onPointerMove={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerMove?.(event)
        if (event.pointerType !== "touch") setHighlighted(true)
      }}
      onPointerLeave={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerLeave?.(event)
        setHighlighted(false)
      }}
      {...props}
    />
  )
}

/** The name and the price, or the amount and its value at the end. */
function AssetContent({
  className,
  align = "start",
  ...props
}: React.ComponentProps<"span"> & { align?: "start" | "end" }) {
  return (
    <span
      data-slot="asset-content"
      data-align={align}
      className={cn(
        "flex min-w-0 flex-col gap-0.5",
        align === "start"
          ? "min-w-10 shrink grow basis-20 items-start"
          : "shrink-999 items-end text-end tabular-nums",
        className
      )}
      {...props}
    />
  )
}

function AssetTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="asset-title"
      className={cn(
        "block max-w-full truncate text-base/5 font-semibold",
        className
      )}
      {...props}
    />
  )
}

function AssetDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="asset-description"
      className={cn(
        "flex max-w-full flex-wrap gap-x-1.5 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

/** Next to the price. Write the sign too, for people who cannot see the color. */
function AssetChange({
  className,
  trend = "flat",
  ...props
}: React.ComponentProps<"span"> & { trend?: "up" | "down" | "flat" }) {
  return (
    <span
      data-slot="asset-change"
      data-trend={trend}
      dir="ltr"
      className={cn(
        "data-[trend=down]:text-[color:var(--danger,var(--destructive))] data-[trend=up]:text-[color:var(--success,var(--foreground))]",
        className
      )}
      {...props}
    />
  )
}

/** How much of it. Never cut, since a part of a number is another number. */
function AssetAmount({
  className,
  ...props
}: React.ComponentProps<typeof PrivateAmount>) {
  return (
    <PrivateAmount
      data-slot="asset-amount"
      dir="ltr"
      className={cn("text-base/5 font-semibold wrap-anywhere", className)}
      {...props}
    />
  )
}

/** What it is worth in another currency. */
function AssetValue({
  className,
  ...props
}: React.ComponentProps<typeof PrivateAmount>) {
  return (
    <PrivateAmount
      data-slot="asset-value"
      dir="ltr"
      className={cn(
        "text-[13px]/4 font-medium wrap-anywhere text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

/** Stands for the tokens until they arrive. */
function AssetListLoading({
  className,
  rows = 4,
  label = "Loading tokens",
  ...props
}: React.ComponentProps<"div"> & { rows?: number; label?: string }) {
  return (
    <div
      data-slot="asset-list-loading"
      role="status"
      className={cn(panelClasses, className)}
      {...props}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <span key={index} aria-hidden className={rowClasses}>
          <Skeleton className="size-9 rounded-full" />
          <AssetContent>
            <AssetTitle>
              <Skeleton variant="text" className="w-20" />
            </AssetTitle>
            <AssetDescription>
              <Skeleton variant="text" className="w-24" />
            </AssetDescription>
          </AssetContent>
          <AssetContent align="end" className="text-[13px]/4">
            <Skeleton variant="text" className="w-16 text-base/5" />
            <Skeleton variant="text" className="w-12" />
          </AssetContent>
        </span>
      ))}
    </div>
  )
}

export {
  Asset,
  AssetAmount,
  AssetChange,
  AssetContent,
  AssetDescription,
  AssetList,
  AssetListLoading,
  AssetTitle,
  AssetValue,
}
