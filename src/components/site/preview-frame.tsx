"use client"

import * as React from "react"

import { applyThemeColor } from "@/lib/theme-color"
import { cn } from "@/lib/utils"

/**
 * An example on a page of its own. That way it answers to its own width, and
 * its windows and toasts stay inside it.
 */
export function PreviewFrame({
  name,
  title,
  dark,
  rtl = false,
  decorative = false,
  className,
  ...props
}: Omit<React.ComponentProps<"iframe">, "ref" | "src" | "name"> & {
  name: string
  title: string
  dark: boolean
  rtl?: boolean
  /** Only to look at: it cannot be pressed, and screen readers skip it. */
  decorative?: boolean
}) {
  const ref = React.useRef<HTMLIFrameElement>(null)

  const update = React.useCallback(() => {
    const root = ref.current?.contentDocument?.documentElement
    if (!root) return
    root.classList.toggle("dark", dark)
    root.dir = rtl ? "rtl" : "ltr"
    applyThemeColor(root)
  }, [dark, rtl])
  React.useEffect(update, [update])

  return (
    <iframe
      ref={ref}
      data-preview
      src={`/preview/${name}`}
      title={title}
      onLoad={update}
      {...(decorative && {
        inert: true,
        "aria-hidden": true,
        tabIndex: -1,
        scrolling: "no",
      })}
      className={cn(
        "block border-0",
        decorative && "pointer-events-none",
        className
      )}
      {...props}
    />
  )
}
