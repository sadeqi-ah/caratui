"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Put one around the app. After the first tooltip the next ones open at once,
 * so moving along a row of buttons does not wait at each of them.
 */
function TooltipProvider({
  delayDuration = 400,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
}

function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger(
  props: React.ComponentProps<typeof TooltipPrimitive.Trigger>
) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

/**
 * A few words about a control. It never shows on touch screens, so nothing
 * people need may be only in here.
 */
function TooltipContent({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  container,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content> & {
  /** Where to render. The end of the body by default. */
  container?: React.ComponentProps<typeof TooltipPrimitive.Portal>["container"]
}) {
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-50 flex w-fit max-w-60 origin-(--radix-tooltip-content-transform-origin) items-center gap-2 rounded-[12px] bg-foreground px-3 py-2 text-[13px]/[18px] font-semibold text-pretty text-background select-none",
          "transition-[opacity,scale] duration-150 ease-[cubic-bezier(0.25,1,0.5,1)] starting:opacity-0 motion-safe:starting:scale-95",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow
          width={12}
          height={6}
          className="fill-foreground"
        />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

/** The keys that do the same. Goes after the text. */
function TooltipShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="tooltip-shortcut"
      className={cn("shrink-0 font-sans font-medium opacity-60", className)}
      {...props}
    />
  )
}

export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
}
