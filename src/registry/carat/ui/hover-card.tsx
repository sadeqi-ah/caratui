"use client"

import * as React from "react"
import { HoverCard as HoverCardPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { menuWindowClasses } from "@/registry/carat/ui/dropdown-menu"
import { popoverColors } from "@/registry/carat/ui/popover"

/**
 * More about a link, for a pointer that rests on it. It does not open on touch
 * screens, so all of it should be on the page of the link too.
 */
function HoverCard({
  openDelay = 400,
  closeDelay = 200,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return (
    <HoverCardPrimitive.Root
      data-slot="hover-card"
      openDelay={openDelay}
      closeDelay={closeDelay}
      {...props}
    />
  )
}

/** A link. Give it your own with asChild. */
function HoverCardTrigger(
  props: React.ComponentProps<typeof HoverCardPrimitive.Trigger>
) {
  return (
    <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
  )
}

function HoverCardContent({
  className,
  align = "start",
  sideOffset = 8,
  collisionPadding = 8,
  container,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content> & {
  /** Where to render. The end of the body by default. */
  container?: React.ComponentProps<
    typeof HoverCardPrimitive.Portal
  >["container"]
}) {
  return (
    <HoverCardPrimitive.Portal container={container}>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          menuWindowClasses,
          popoverColors,
          "flex w-76 max-w-(--radix-hover-card-content-available-width) origin-(--radix-hover-card-content-transform-origin) flex-col gap-3.5 p-4",
          className
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
