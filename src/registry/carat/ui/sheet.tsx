"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Dialog as Sheet,
  DialogBody,
  DialogClose as SheetClose,
  DialogContent,
  DialogDescription as SheetDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle as SheetTitle,
  DialogTrigger as SheetTrigger,
} from "@/registry/carat/ui/dialog"

// It comes in from its own side, by its width and the space beside it.
const sideClasses = {
  end: "sm:items-end sm:[--window-from:calc((100%+1rem)*var(--sheet-side))_0] sm:[--window-to:calc((100%+1rem)*var(--sheet-side))_0]",
  start:
    "sm:items-start sm:[--window-from:calc((100%+1rem)*var(--sheet-side)*-1)_0] sm:[--window-to:calc((100%+1rem)*var(--sheet-side)*-1)_0]",
}

/**
 * A window at the side of a wide screen, while the page stays in sight. On a
 * phone it comes from the bottom and is dragged down to close, like a Dialog.
 */
function SheetContent({
  className,
  overlayClassName,
  side = "end",
  ...props
}: React.ComponentProps<typeof DialogContent> & {
  /** Where it is on a wide screen. */
  side?: "start" | "end"
}) {
  return (
    <DialogContent
      data-side={side}
      data-surface="card"
      overlayClassName={cn(
        "[--sheet-side:1] sm:justify-center sm:p-3 rtl:[--sheet-side:-1]",
        "sm:[--window-ease:cubic-bezier(0.3,0.8,0.2,1)] sm:[--window-opacity:1] sm:[--window-time:400ms]",
        sideClasses[side],
        overlayClassName
      )}
      className={cn(
        "bg-[var(--surface-card,var(--card))] sm:h-full sm:max-w-95 sm:rounded-[calc(var(--radius-card,24px)+4px)] dark:bg-[var(--surface,var(--background))]",
        className
      )}
      {...props}
    />
  )
}

function SheetHeader({
  className,
  ...props
}: React.ComponentProps<typeof DialogHeader>) {
  return (
    <DialogHeader
      className={cn("items-start ps-6 pe-14 text-start", className)}
      {...props}
    />
  )
}

/** Scrolls when it is long. */
function SheetBody({
  className,
  ...props
}: React.ComponentProps<typeof DialogBody>) {
  return <DialogBody className={cn("px-6", className)} {...props} />
}

/** Its buttons are below each other, the main one first. */
function SheetFooter({
  className,
  ...props
}: React.ComponentProps<typeof DialogFooter>) {
  return <DialogFooter className={cn("flex-col p-6", className)} {...props} />
}

export {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
}
