"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import { inputFill } from "@/registry/carat/ui/input"

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn(
        "flex min-w-0 flex-col gap-4 data-[orientation=vertical]:flex-row",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "flex w-fit max-w-full shrink-0 rounded-[min(var(--radius-field,17px),17px)]",
  {
    variants: {
      variant: {
        default: cn("p-[3px]", inputFill),
        line: "",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

// The tabs scroll inside the bar when they do not fit, so its round ends stay in
// place. The scroller's extra padding on touch screens keeps the 44px hit areas
// of the tabs from being clipped.
function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <div
      data-slot="tabs-bar"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
    >
      <div
        data-slot="tabs-scroller"
        className="col-span-full min-w-0 flex-1 [scrollbar-width:none] overflow-x-auto rounded-[calc(min(var(--radius-field,17px),17px)-3px)] pointer-coarse:-my-2 pointer-coarse:py-2 [&::-webkit-scrollbar]:hidden"
      >
        <TabsPrimitive.List
          data-slot="tabs-list"
          className="relative flex w-max min-w-full gap-2 data-[orientation=vertical]:flex-col"
          {...props}
        >
          <BlobIndicator
            active="[role=tab][data-state=active]"
            items="[role=tab]"
            className="rounded-[calc(min(var(--radius-field,17px),17px)-3px)]"
          />
          {children}
        </TabsPrimitive.List>
      </div>
    </div>
  )
}

// Until the indicator has measured the tabs, the active tab draws its own fill.
// Only the text color fades: a fading fill would overlap the indicator.
//
// Radix focuses a pressed tab by code, which browsers may take for the keyboard.
// The mark keeps the ring away until a key is pressed.
function TabsTrigger({
  className,
  onMouseDown,
  onKeyDown,
  onBlur,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      onMouseDown={(event) => {
        event.currentTarget.dataset.pressed = ""
        onMouseDown?.(event)
      }}
      onKeyDown={(event) => {
        delete event.currentTarget.dataset.pressed
        onKeyDown?.(event)
      }}
      onBlur={(event) => {
        delete event.currentTarget.dataset.pressed
        onBlur?.(event)
      }}
      className={cn(
        "relative inline-flex h-7 flex-1 items-center data-[orientation=vertical]:flex-none justify-center gap-1 rounded-[calc(min(var(--radius-field,17px),17px)-3px)] px-3 text-[15px]/5 font-semibold whitespace-nowrap text-muted-foreground select-none",
        "transition-[color] duration-150 ease-linear hover:text-foreground",
        "data-[state=active]:text-[color:var(--primary-tint-foreground,var(--primary))]",
        "[[data-slot=tabs-list]:not([data-indicator])_&]:data-[state=active]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
        "inset-ring-ring outline-hidden focus-visible:not-data-pressed:inset-ring-2",
        "disabled:pointer-events-none disabled:opacity-40",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-inset-y-2",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
