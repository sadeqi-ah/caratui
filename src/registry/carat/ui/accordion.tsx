"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"

/** A card of its own on a page, and part of the card when it is inside one. */
function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-surface="card"
      className={cn(
        "flex w-full min-w-0 flex-col rounded-[var(--radius-card,24px)] bg-card p-1.5 text-card-foreground",
        "in-data-[slot=card]:bg-transparent in-data-[slot=card]:px-1.5 in-data-[slot=card]:py-0",
        className
      )}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("data-disabled:opacity-40", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[var(--radius-row,18px)] px-2.5 py-3 text-start text-base/5 font-semibold",
          "transition-colors duration-200 hover:bg-accent/50 active:bg-accent active:duration-0",
          "inset-ring-ring outline-hidden focus-visible:inset-ring-2 disabled:pointer-events-none",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
          className
        )}
        {...props}
      >
        <span className="flex min-w-0 flex-1 items-center gap-3">
          {children}
        </span>
        <IconPlaceholder
          hugeicons="ArrowDown01Icon"
          lucide="ChevronDownIcon"
          tabler="IconChevronDown"
          phosphor="CaretDownIcon"
          remixicon="RiArrowDownSLine"
          aria-hidden
          className="size-5 text-muted-foreground transition-[rotate] duration-250 ease-[cubic-bezier(0.25,1,0.5,1)] group-data-[state=open]/accordion-trigger:rotate-180 motion-reduce:transition-none"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="grid grid-cols-[minmax(0,1fr)] grid-rows-[1fr] motion-safe:data-[state=closed]:animate-[accordion-close_250ms_cubic-bezier(0.32,0.72,0,1)_forwards] motion-safe:data-[state=open]:animate-[accordion-open_300ms_cubic-bezier(0.32,0.72,0,1)]"
      {...props}
    >
      <div className="min-h-0 overflow-y-clip">
        <div
          className={cn(
            "px-2.5 pt-0.5 pb-3.5 text-[15px]/5 font-medium text-pretty text-muted-foreground",
            className
          )}
        >
          {children}
        </div>
      </div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger }
