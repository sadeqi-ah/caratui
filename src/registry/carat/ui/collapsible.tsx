"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Reveal } from "@/registry/carat/ui/reveal"
import { TextSwap } from "@/registry/carat/ui/text-swap"

const OpenContext = React.createContext(false)

/** Hides what few people need. For a list of questions, use an Accordion. */
function Collapsible({
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen)
  const open = openProp ?? ownOpen

  return (
    <OpenContext value={open}>
      <CollapsiblePrimitive.Root
        data-slot="collapsible"
        open={open}
        onOpenChange={(next) => {
          setOwnOpen(next)
          onOpenChange?.(next)
        }}
        className={cn("flex w-full min-w-0 flex-col items-start", className)}
        {...props}
      />
    </OpenContext>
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
  const open = React.useContext(OpenContext)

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
      ) : typeof children === "string" && typeof openLabel === "string" ? (
        <TextSwap direction={open ? 1 : -1}>
          {open ? openLabel : children}
        </TextSwap>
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
}: Omit<
  React.ComponentProps<typeof CollapsiblePrimitive.Content>,
  "asChild" | "forceMount"
>) {
  const open = React.useContext(OpenContext)

  return (
    <CollapsiblePrimitive.Content
      // Reveal takes it out of the page, once it has closed.
      forceMount
      data-slot="collapsible-content"
      className="w-full"
      {...props}
    >
      <Reveal open={open}>
        <div className={cn("pt-1.5", className)}>{children}</div>
      </Reveal>
    </CollapsiblePrimitive.Content>
  )
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger }
