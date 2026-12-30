"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"

/**
 * Numbers to compare, on a wide screen. On a phone, show the same data as a
 * list of Items instead. It scrolls sideways when it does not fit.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="w-full min-w-0 overflow-x-auto overscroll-x-contain in-data-[slot=card]:-my-2 in-data-[slot=card]:px-2"
    >
      <div className="relative w-max min-w-full">
        <RowHighlight className="inset-x-0" />
        <table
          data-slot="table"
          className={cn(
            "relative w-full border-separate border-spacing-0 text-[15px]/5 font-medium",
            className
          )}
          {...props}
        />
      </div>
    </div>
  )
}

function TableHeader(props: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" {...props} />
}

function TableBody(props: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" {...props} />
}

/** Highlights under the pointer, but not in the header. */
function TableRow({
  className,
  selected = false,
  onPointerEnter,
  onPointerLeave,
  ...props
}: React.ComponentProps<"tr"> & { selected?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      // Not an empty text: the data-selected variant of shadcn wants "true".
      data-selected={selected || undefined}
      aria-selected={selected || undefined}
      className={cn(
        "data-selected:*:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] *:first:rounded-s-[var(--radius-row,18px)] *:last:rounded-e-[var(--radius-row,18px)]",
        className
      )}
      {...props}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        const row = event.currentTarget
        if (event.pointerType !== "touch" && row.closest("tbody"))
          row.dataset.highlighted = ""
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        delete event.currentTarget.dataset.highlighted
      }}
    />
  )
}

type Sort = "asc" | "desc" | false

function TableHead({
  className,
  numeric = false,
  sort,
  onSort,
  children,
  ...props
}: React.ComponentProps<"th"> & {
  /** Lines up with the end, like the numbers under it. */
  numeric?: boolean
  /** The order the table is in because of this column. */
  sort?: Sort
  /** Makes the label a button. Sort your data when it is called. */
  onSort?: () => void
}) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={
        sort ? (sort === "asc" ? "ascending" : "descending") : undefined
      }
      className={cn(
        "h-9 px-3 text-[13px]/[18px] font-semibold whitespace-nowrap",
        sort ? "text-foreground" : "text-muted-foreground",
        numeric ? "text-end" : "text-start",
        className
      )}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "group/sort relative inline-flex cursor-pointer align-middle items-center gap-1 rounded-md outline-offset-2 outline-ring transition-colors duration-150 hover:text-foreground focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
            // The arrow stays on the inner side, so the label keeps its edge.
            numeric && "flex-row-reverse"
          )}
        >
          {children}
          <IconPlaceholder
            hugeicons="ArrowUp02Icon"
            lucide="ArrowUpIcon"
            tabler="IconArrowUp"
            phosphor="ArrowUpIcon"
            remixicon="RiArrowUpLine"
            aria-hidden
            className={cn(
              "size-3.5 shrink-0 transition-[opacity,rotate] duration-200 motion-reduce:transition-none",
              sort !== "asc" && "rotate-180",
              !sort &&
                "opacity-0 group-hover/sort:opacity-50 group-focus-visible/sort:opacity-50"
            )}
          />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

function TableCell({
  className,
  numeric = false,
  ...props
}: React.ComponentProps<"td"> & { numeric?: boolean }) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-14 px-3 py-2",
        numeric && "text-end whitespace-nowrap tabular-nums",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "caption-bottom px-3 py-2 text-start text-[13px]/[18px] font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
}
