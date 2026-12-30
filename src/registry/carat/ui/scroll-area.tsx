"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Scrolls with a thin bar that lies over the content, the same in every
 * browser. Give it a height, or a place that has one.
 */
function ScrollArea({
  className,
  viewportClassName,
  viewportRef,
  orientation = "vertical",
  children,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root> & {
  orientation?: "vertical" | "horizontal" | "both"
  /** For the part that scrolls, such as its padding. */
  viewportClassName?: string
  /** The element that scrolls. */
  viewportRef?: React.Ref<HTMLDivElement>
}) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn(
        "relative flex min-h-0 min-w-0 flex-col overflow-hidden",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        className={cn(
          // Relative, so what is absolute inside is clipped and scrolls too.
          "relative min-h-0 w-full flex-1 rounded-[inherit] -outline-offset-2 outline-ring focus-visible:outline-2",
          // A table would grow with a long line, which then is never cut off.
          orientation === "vertical" && "[&>div]:block!",
          viewportClassName
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {orientation !== "horizontal" && <ScrollBar />}
      {orientation !== "vertical" && <ScrollBar orientation="horizontal" />}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Scrollbar>) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "group/scrollbar z-20 flex touch-none select-none",
        "motion-safe:data-[state=hidden]:animate-[scroll-bar-out_200ms_ease-out_forwards] motion-safe:data-[state=visible]:animate-[scroll-bar-in_150ms_ease-out]",
        // Room at the ends keeps it out of round corners.
        orientation === "vertical"
          ? "h-full w-3 py-3 ps-[3px] pe-1"
          : "h-3 flex-col px-3 pt-[3px] pb-1",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          "relative flex-1 rounded-full bg-foreground/25 transition-colors duration-150 group-hover/scrollbar:bg-foreground/40 group-active/scrollbar:bg-foreground/50",
          "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-11 before:min-w-4 before:-translate-1/2"
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
