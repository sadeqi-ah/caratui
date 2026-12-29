import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

function ItemSection({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="item-section"
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    />
  )
}

function ItemSectionLabel({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="item-section-label"
      className={cn(
        "px-2 text-[13px]/[18px] font-bold text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function ItemSectionNote({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-section-note"
      className={cn(
        "px-2 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

// A card of its own on a page, and part of the card when it is inside one. It
// has no list role, because rows are often links or buttons.
function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-group"
      data-surface="card"
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-card,24px)] bg-card text-card-foreground",
        "in-data-[slot=card]:rounded-none in-data-[slot=card]:bg-transparent in-data-[slot=card-content]:-mx-(--card-space)",
        className
      )}
      {...props}
    />
  )
}

// Use asChild with a link, a button or a label to make the whole row respond.
// Its parts are spans, since those elements may not contain a div.
function Item({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div"

  return (
    <Comp
      data-slot="item"
      className={cn(
        "relative flex min-h-12 w-full items-center gap-3 overflow-x-clip px-[var(--card-space,1rem)] py-2 text-start has-data-[slot=item-description]:min-h-16",
        "[&:is(a,button,label)]:cursor-pointer [&:is(a,button,label)]:transition-colors [&:is(a,button,label)]:duration-200 [&:is(a,button,label)]:hover:bg-accent/35 [&:is(a,button,label)]:active:bg-accent [&:is(a,button,label)]:active:duration-0",
        // The ring sits inside, because the group clips its corners.
        "outline-hidden focus-visible:before:pointer-events-none focus-visible:before:absolute focus-visible:before:inset-1 focus-visible:before:rounded-[calc(var(--radius-card,24px)-4px)] focus-visible:before:border-2 focus-visible:before:border-ring",
        "disabled:pointer-events-none aria-disabled:pointer-events-none [&:is(:disabled,[aria-disabled=true])>:not([data-slot=item-content])]:opacity-40 [&:is(:disabled,[aria-disabled=true])>[data-slot=item-content]>*]:opacity-40",
        // A disabled checkbox or radio in the row turns the row off, and dims itself.
        "has-[>:is([role=checkbox],[role=radio]):disabled]:pointer-events-none has-[>:is([role=checkbox],[role=radio]):disabled]:[&>[data-slot=item-content]>*]:opacity-40",
        // The line to the next row starts wherever the text starts, whatever the
        // media is: it has no inline position, and the row clips its far end.
        "[&:has(+[data-slot=item])>[data-slot=item-content]:not([data-slot=item-content]+*)]:after:absolute [&:has(+[data-slot=item])>[data-slot=item-content]:not([data-slot=item-content]+*)]:after:bottom-0 [&:has(+[data-slot=item])>[data-slot=item-content]:not([data-slot=item-content]+*)]:after:h-px [&:has(+[data-slot=item])>[data-slot=item-content]:not([data-slot=item-content]+*)]:after:w-screen [&:has(+[data-slot=item])>[data-slot=item-content]:not([data-slot=item-content]+*)]:after:bg-border",
        // A second content is the trailing amount.
        "[&>[data-slot=item-content]+[data-slot=item-content]]:flex-none [&>[data-slot=item-content]+[data-slot=item-content]]:items-end [&>[data-slot=item-content]+[data-slot=item-content]]:tabular-nums [&>[data-slot=item-content]+[data-slot=item-content]>[data-slot=item-title]]:text-[15px]",
        className
      )}
      {...props}
    />
  )
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "[&_svg:not([class*='size-'])]:size-5",
        /** A colored tile, for settings. */
        icon: "size-7 rounded-[8px] bg-primary text-primary-foreground [&_svg:not([class*='size-'])]:size-[18px]",
        /** A circle for a picture, an initial or a status icon. */
        image:
          "size-9 overflow-hidden rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-base/5 font-semibold text-[color:var(--primary-tint-foreground,var(--primary))] [&_img]:size-full [&_img]:object-cover [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <span
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="item-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-0.5 py-1", className)}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="item-title"
      className={cn(
        "block truncate text-base/5 font-semibold has-data-[slot=badge]:flex has-data-[slot=badge]:items-center has-data-[slot=badge]:gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function ItemDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="item-actions"
      className={cn(
        "flex shrink-0 items-center gap-1 text-base/5 font-semibold text-muted-foreground [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSection,
  ItemSectionLabel,
  ItemSectionNote,
  ItemTitle,
}
