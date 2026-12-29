"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

function getScroller(element: HTMLElement | null): HTMLElement | null {
  if (!element || element === document.body) return null
  // It only says that it scrolls once its bar is there.
  if (element.matches("[data-slot=scroll-area-viewport]")) return element
  const { overflowY } = getComputedStyle(element)
  return overflowY === "auto" || overflowY === "scroll"
    ? element
    : getScroller(element.parentElement)
}

/**
 * Lets a page fade out under a bar that stays at its top, in place of a line or
 * a shadow. It shows once the page has scrolled. Put it last in the bar, which
 * has to be positioned and have the color of the page.
 */
function ScrollFade({ className, ...props }: React.ComponentProps<"span">) {
  const ref = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const fade = ref.current
    if (!fade) return
    const scroller = getScroller(fade.parentElement)
    const update = () => {
      const top = scroller ? scroller.scrollTop : window.scrollY
      fade.toggleAttribute("data-scrolled", top > 0)
    }

    const target = scroller ?? window
    update()
    target.addEventListener("scroll", update, { passive: true })
    return () => target.removeEventListener("scroll", update)
  }, [])

  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="scroll-fade"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-full h-5 bg-linear-to-b from-background to-transparent opacity-0 transition-opacity duration-200 data-scrolled:opacity-100",
        className
      )}
      {...props}
    />
  )
}

export { ScrollFade }
