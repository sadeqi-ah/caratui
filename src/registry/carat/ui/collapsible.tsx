"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"

/** Hides what few people need. For a list of questions, use an Accordion. */
function Collapsible({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      className={cn("flex w-full min-w-0 flex-col items-start", className)}
      {...props}
    />
  )
}

/** A line of text with an arrow. Give it a button of your own with asChild. */
function CollapsibleTrigger({
  className,
  asChild,
  openLabel,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Trigger> & {
  /** What it says while it is open, such as "Fewer details". */
  openLabel?: React.ReactNode
}) {
  if (asChild)
    return (
      <CollapsiblePrimitive.Trigger
        asChild
        data-slot="collapsible-trigger"
        className={className}
        {...props}
      >
        {children}
      </CollapsiblePrimitive.Trigger>
    )

  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        "group/collapsible-trigger relative inline-flex cursor-pointer items-center gap-1.5 rounded-sm py-1.5 text-start text-[15px]/5 font-bold text-[color:var(--link,var(--primary))]",
        "outline-offset-2 outline-ring focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-40",
        "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5",
        className
      )}
      {...props}
    >
      {openLabel === undefined ? (
        children
      ) : (
        <>
          <span className="group-data-[state=open]/collapsible-trigger:hidden">
            {children}
          </span>
          <span className="hidden group-data-[state=open]/collapsible-trigger:inline">
            {openLabel}
          </span>
        </>
      )}
      <IconPlaceholder
        hugeicons="ArrowDown01Icon"
        lucide="ChevronDownIcon"
        tabler="IconChevronDown"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        aria-hidden
        className="size-4 shrink-0 transition-[rotate] duration-250 ease-[cubic-bezier(0.25,1,0.5,1)] group-data-[state=open]/collapsible-trigger:rotate-180 motion-reduce:transition-none"
      />
    </CollapsiblePrimitive.Trigger>
  )
}

function CollapsibleContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
  return (
    <CollapsiblePrimitive.Content
      data-slot="collapsible-content"
      className="w-full overflow-hidden motion-safe:data-[state=closed]:animate-[collapsible-close_200ms_cubic-bezier(0.25,1,0.5,1)_forwards] motion-safe:data-[state=open]:animate-[collapsible-open_250ms_cubic-bezier(0.25,1,0.5,1)]"
      {...props}
    >
      <div className={cn("pt-1.5", className)}>{children}</div>
    </CollapsiblePrimitive.Content>
  )
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger }
