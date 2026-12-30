"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type ResizableContextValue = {
  size: number
  min: number
  max: number
  orientation: "horizontal" | "vertical"
  setSize: (size: number) => void
  reset: () => void
}

const ResizableContext = React.createContext<ResizableContextValue | null>(null)

/**
 * Two panels with a handle between them. For three, put another one of these in
 * a panel.
 */
function Resizable({
  className,
  orientation = "horizontal",
  size: sizeProp,
  defaultSize = 50,
  onSizeChange,
  min = 20,
  max = 80,
  style,
  ...props
}: React.ComponentProps<"div"> & {
  /** Vertical has one panel above the other, and needs a height. */
  orientation?: "horizontal" | "vertical"
  /** How much the first panel takes, in percent. */
  size?: number
  defaultSize?: number
  /** Save it here to have the same size next time. */
  onSizeChange?: (size: number) => void
  /** The least and the most of the first panel, in percent. */
  min?: number
  max?: number
}) {
  const [ownSize, setOwnSize] = React.useState(defaultSize)
  const size = sizeProp ?? ownSize

  const setSize = (next: number) => {
    const rounded = Math.round(Math.min(max, Math.max(min, next)) * 10) / 10
    if (rounded === size) return
    setOwnSize(rounded)
    onSizeChange?.(rounded)
  }

  return (
    <ResizableContext
      value={{
        size,
        min,
        max,
        orientation,
        setSize,
        reset: () => setSize(defaultSize),
      }}
    >
      <div
        data-slot="resizable"
        data-orientation={orientation}
        style={
          { "--resizable-size": `${size}%`, ...style } as React.CSSProperties
        }
        className={cn(
          "flex size-full min-w-0 data-[orientation=vertical]:flex-col",
          "[&>[data-slot=resizable-panel]:first-child]:flex-[0_1_var(--resizable-size)]",
          className
        )}
        {...props}
      />
    </ResizableContext>
  )
}

function ResizablePanel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="resizable-panel"
      className={cn("relative min-h-0 min-w-0 flex-1 overflow-auto", className)}
      {...props}
    />
  )
}

/** Drag it, use the arrow keys, or press it twice for the first size. */
function ResizableHandle({
  className,
  "aria-label": label = "Resize",
  ...props
}: Omit<React.ComponentProps<"div">, "children">) {
  const context = React.useContext(ResizableContext)
  if (!context)
    throw new Error("A ResizableHandle must be used within a Resizable.")
  const { size, min, max, orientation, setSize, reset } = context
  const isVertical = orientation === "vertical"

  const isRtl = (element: Element) =>
    !isVertical && getComputedStyle(element).direction === "rtl"

  return (
    <div
      role="separator"
      tabIndex={0}
      data-slot="resizable-handle"
      aria-label={label}
      aria-orientation={isVertical ? "horizontal" : "vertical"}
      aria-valuenow={Math.round(size)}
      aria-valuemin={min}
      aria-valuemax={max}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        // Dragging must not select the text of the panels.
        event.preventDefault()
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const handle = event.currentTarget
        if (!handle.hasPointerCapture(event.pointerId)) return
        const box = handle.parentElement!.getBoundingClientRect()
        const grip = handle.getBoundingClientRect()
        // The panel ends where the handle starts, and the pointer is in its middle.
        const place = isVertical
          ? (event.clientY - box.top - grip.height / 2) / box.height
          : isRtl(handle)
            ? (box.right - event.clientX - grip.width / 2) / box.width
            : (event.clientX - box.left - grip.width / 2) / box.width
        setSize(place * 100)
      }}
      onDoubleClick={reset}
      onKeyDown={(event) => {
        const rtl = isRtl(event.currentTarget)
        const more = isVertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
        const less = isVertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
        const next = {
          [more]: size + 5,
          [less]: size - 5,
          Home: min,
          End: max,
        }[event.key]
        if (next === undefined) return
        event.preventDefault()
        setSize(next)
      }}
      className={cn(
        "group/handle relative flex shrink-0 touch-none items-center justify-center outline-hidden select-none",
        isVertical ? "h-4 cursor-row-resize" : "w-4 cursor-col-resize",
        "pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5",
        className
      )}
      {...props}
    >
      <span
        className={cn(
          "rounded-full bg-border transition-[width,height,background-color] duration-200 ease-out group-hover/handle:bg-primary group-focus-visible/handle:bg-primary group-active/handle:bg-primary motion-reduce:transition-none",
          isVertical
            ? "h-1 w-8 group-hover/handle:w-14 group-focus-visible/handle:w-14 group-active/handle:w-14"
            : "h-8 w-1 group-hover/handle:h-14 group-focus-visible/handle:h-14 group-active/handle:h-14"
        )}
      />
    </div>
  )
}

export { Resizable, ResizableHandle, ResizablePanel }
