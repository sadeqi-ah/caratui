"use client"

import * as React from "react"

import { PreviewFrame } from "@/components/site/preview-frame"
import { cn } from "@/lib/utils"

/** A page of a fixed size, made smaller until it fits. */
export function ScaledFrame({
  width,
  height,
  className,
  ...props
}: Omit<React.ComponentProps<typeof PreviewFrame>, "width" | "height"> & {
  width: number
  height: number
}) {
  const [room, setRoom] = React.useState(0)
  const scale = room ? Math.min(1, room / width) : 1

  const measure = React.useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      // It is zero while something else is shown in its place.
      if (entry.contentRect.width) setRoom(entry.contentRect.width)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={measure}
      dir="ltr"
      className="w-full overflow-hidden"
      // Has its final size before any code runs, so nothing around it jumps.
      style={{ aspectRatio: `${width} / ${height}`, maxHeight: height }}
    >
      <PreviewFrame
        style={{
          width,
          height,
          scale,
          // By hand, since it is wider than its place before it is scaled.
          marginLeft: Math.max(0, (room - width) / 2),
          visibility: room ? undefined : "hidden",
        }}
        className={cn("max-w-none origin-top-left", className)}
        {...props}
      />
    </div>
  )
}
