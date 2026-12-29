"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Rises into place once it is scrolled to, and then starts the animations inside
 * it, such as that of a chart. What is on the screen from the start does not
 * wait, and without JavaScript everything is just there.
 */
export function Appear({
  as: Comp = "div",
  delay = 0,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  as?: "div" | "section" | "li"
  /** In milliseconds, so things beside each other follow one another. */
  delay?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = ref.current
    if (
      !element ||
      element.getBoundingClientRect().top < window.innerHeight ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    element.dataset.waiting = ""
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Someone who jumped past it should not find a hole on the way back.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
        observer.disconnect()
        delete element.dataset.waiting
        if (entry.isIntersecting)
          element.animate(
            [
              { opacity: 0, translate: "0 28px" },
              { opacity: 1, translate: "0 0" },
            ],
            {
              duration: 700,
              delay,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              fill: "backwards",
            }
          )
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      delete element.dataset.waiting
    }
  }, [delay])

  const Element = Comp as "div"
  return (
    <Element
      ref={ref}
      className={cn("data-waiting:opacity-0 data-waiting:**:animate-none!", className)}
      {...props}
    />
  )
}
