"use client"

import * as React from "react"
import { ContextMenu as MenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import {
  ContextMenu as MessageMenu,
  ContextMenuContent,
  ContextMenuItem as MessageMenuItem,
  ContextMenuSeparator as MessageMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/carat/ui/context-menu"

/**
 * What the menu belongs to. Use asChild with a ChatBubble. It opens by holding
 * on a phone, with a right click, and with Enter on a keyboard.
 */
function MessageMenuTrigger({
  className,
  onPointerDown,
  onKeyDown,
  onKeyUp,
  ...props
}: React.ComponentProps<typeof ContextMenuTrigger>) {
  return (
    <ContextMenuTrigger
      tabIndex={0}
      // It gets the focus back from the menu, but only a keyboard needs to see it.
      onPointerDown={(event) => {
        onPointerDown?.(event)
        event.currentTarget.dataset.pointer = ""
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event)
        delete event.currentTarget.dataset.pointer
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const element = event.currentTarget
        // A button inside has its own Enter.
        if (event.target !== element || event.defaultPrevented) return
        if (event.key !== "Enter" && event.key !== " ") return
        event.preventDefault()
        const { left, right, bottom } = element.getBoundingClientRect()
        const isRtl = getComputedStyle(element).direction === "rtl"
        element.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: isRtl ? right : left,
            clientY: bottom,
          })
        )
      }}
      className={cn(
        "outline-offset-2 outline-ring not-data-pointer:focus-visible:outline-2",
        className
      )}
      {...props}
    />
  )
}

function MessageMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuContent>) {
  return (
    <ContextMenuContent
      data-slot="message-menu-content"
      className={cn(
        "min-w-64",
        // The emojis show themselves which one is active.
        "has-[[data-slot=message-menu-reaction][data-highlighted]]:[&>[data-slot=row-highlight]]:opacity-0!",
        className
      )}
      {...props}
    />
  )
}

/** A row of emojis to answer with. Put it first in the menu. */
function MessageMenuReactions({
  className,
  emojis = ["👍", "❤️", "😂", "🔥", "😮", "😢"],
  chosen = [],
  onPick,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  emojis?: string[]
  /** The ones you gave already. */
  chosen?: string[]
  onPick: (emoji: string) => void
}) {
  return (
    <div
      role="group"
      data-slot="message-menu-reactions"
      onKeyDown={(event) => {
        // The menu itself only knows up and down.
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (!step) return
        const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
        const items = [...event.currentTarget.children] as HTMLElement[]
        const index = items.indexOf(event.target as HTMLElement)
        const next = items[index + (isRtl ? -step : step)]
        if (index < 0 || !next) return
        event.preventDefault()
        event.stopPropagation()
        next.focus()
      }}
      className={cn("flex justify-between gap-0.5", className)}
      {...props}
    >
      {emojis.map((emoji) => (
        <MenuPrimitive.CheckboxItem
          key={emoji}
          data-slot="message-menu-reaction"
          checked={chosen.includes(emoji)}
          onSelect={() => onPick(emoji)}
          className="flex size-10 cursor-default items-center justify-center rounded-full text-2xl/7 outline-hidden transition-[background-color,scale] duration-150 select-none data-highlighted:bg-accent data-[state=checked]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] motion-safe:data-highlighted:scale-115"
        >
          {emoji}
        </MenuPrimitive.CheckboxItem>
      ))}
    </div>
  )
}

export {
  MessageMenu,
  MessageMenuContent,
  MessageMenuItem,
  MessageMenuReactions,
  MessageMenuSeparator,
  MessageMenuTrigger,
}
