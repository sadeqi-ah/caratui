"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// How fast the blob follows, per second. It arrives after about a seventh of one.
const speed = 44
// The most it grows while it moves, in pixels, however far or fast it goes.
const maxStretch = 8

// The row of an open submenu stays highlighted while the focus is in there.
const findRow = (list: HTMLElement) =>
  list.querySelector<HTMLElement>("[data-highlighted]") ??
  list.querySelector<HTMLElement>("[aria-haspopup=menu][data-state=open]")

/**
 * The fill behind the highlighted row of a list. It follows the rows like a
 * blob: a spring that never overshoots, a little taller while it moves. A new
 * row only gives the spring a new target, so it keeps its speed and stays close
 * when the pointer runs through the list. Put it first in a positioned element
 * whose rows are positioned too, and have data-highlighted when they are active.
 */
function RowHighlight({ className, ...props }: React.ComponentProps<"span">) {
  const ref = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const blob = ref.current
    const list = blob?.parentElement
    if (!blob || !list) return

    let row: HTMLElement | null = null
    let target = { top: 0, height: 0 }
    let limit = 0
    let top = 0
    let height = 0
    let velocity = 0 // px per second
    let frame = 0
    let lastTime = 0

    const draw = () => {
      const stretch = maxStretch * (1 - Math.exp(-Math.abs(velocity) / 1000))
      // Stays inside the list, where it would otherwise be cut or scroll it.
      const start = Math.max(0, top - stretch / 2)
      const end = Math.min(limit, top + height + stretch / 2)
      blob.style.translate = `0 ${start}px`
      blob.style.height = `${end - start}px`
    }

    const jump = () => {
      cancelAnimationFrame(frame)
      frame = 0
      velocity = 0
      ;({ top, height } = target)
      draw()
    }

    // Solves a critically damped spring for the time that passed, so it is the
    // same at any frame rate.
    const step = (now: number) => {
      const time = Math.max(0, now - lastTime) / 1000
      lastTime = now
      const left = Math.exp(-speed * time)
      const offset = top - target.top
      const push = velocity + speed * offset
      top = target.top + (offset + push * time) * left
      velocity = (velocity - speed * push * time) * left
      height = target.height + (height - target.height) * left

      if (Math.abs(top - target.top) < 0.1 && Math.abs(velocity) < 5) {
        return jump()
      }
      draw()
      frame = requestAnimationFrame(step)
    }

    const place = (resized = false) => {
      const next = findRow(list)
      if (!next) {
        // The pointer leaves one row just before it enters the next, so the
        // blob waits a moment before it goes.
        blob.style.transitionDelay = "50ms"
        blob.style.opacity = "0"
        return
      }

      const visible = getComputedStyle(blob).opacity !== "0"
      const moves =
        visible &&
        !resized &&
        next !== row &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      const same =
        next === row &&
        next.offsetTop === target.top &&
        next.offsetHeight === target.height

      row = next
      target = { top: next.offsetTop, height: next.offsetHeight }
      limit = Math.max(list.scrollHeight, target.top + target.height)
      blob.style.transitionDelay = "0ms"
      blob.style.opacity = "1"

      if (!moves) {
        if (!visible || !same) jump()
      } else if (!frame) {
        lastTime = performance.now()
        frame = requestAnimationFrame(step)
      }
    }

    const changes = new MutationObserver(() => place())
    changes.observe(list, {
      subtree: true,
      childList: true,
      attributeFilter: ["data-highlighted", "data-state"],
    })

    // The first call only reports the current size.
    let size = `${list.clientWidth}x${list.clientHeight}`
    const resizes = new ResizeObserver(() => {
      const next = `${list.clientWidth}x${list.clientHeight}`
      if (size === next) return
      size = next
      place(true)
    })
    resizes.observe(list)

    place()
    return () => {
      cancelAnimationFrame(frame)
      changes.disconnect()
      resizes.disconnect()
    }
  }, [])

  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="row-highlight"
      className={cn(
        "pointer-events-none absolute inset-x-1.5 top-0 rounded-[var(--radius-row,18px)] bg-accent opacity-0 transition-opacity duration-120 ease-linear",
        className
      )}
      {...props}
    />
  )
}

export { RowHighlight }
