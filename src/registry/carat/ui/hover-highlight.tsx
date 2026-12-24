"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// The same calm spring as the Row highlight: it arrives after about a seventh
// of a second and never overshoots.
const speed = 44
// The most it grows while it moves, in pixels, however far or fast it goes.
const maxStretch = 8

type Box = [x: number, y: number, width: number, height: number]

/**
 * The fill under the pointer in a bar, a column or a grid of links. It slides
 * from one to the next like a blob, in any direction. Put it first in a
 * positioned list whose items are positioned too. It never shows on touch
 * screens. For menus and lists with a keyboard highlight, use RowHighlight.
 */
function HoverHighlight({
  as: Comp = "span",
  items,
  rest,
  className,
}: {
  /** Use "li" in a list element. */
  as?: "span" | "li"
  /** A selector for what it can go to. */
  items: string
  /** A selector for where it stays after the pointer left, such as an open menu. */
  rest?: string
  className?: string
}) {
  const ref = React.useRef<HTMLElement>(null)

  React.useEffect(() => {
    const blob = ref.current
    const list = blob?.parentElement
    if (!blob || !list) return

    let hovered: Element | null = null
    let item: Element | null = null
    let target: Box = [0, 0, 0, 0]
    let box: Box = [0, 0, 0, 0]
    let velocity = [0, 0] // px per second
    let frame = 0
    let lastTime = 0

    const measure = (element: Element): Box => {
      // Divided by the scale, for a window that is still zooming in.
      const outer = list.getBoundingClientRect()
      const inner = element.getBoundingClientRect()
      const scale = outer.width / list.offsetWidth || 1
      return [
        (inner.x - outer.x) / scale,
        (inner.y - outer.y) / scale,
        inner.width / scale,
        inner.height / scale,
      ]
    }

    const draw = () => {
      const [growX, growY] = velocity.map(
        (value) => maxStretch * (1 - Math.exp(-Math.abs(value) / 1000))
      )
      blob.style.translate = `${box[0] - growX / 2}px ${box[1] - growY / 2}px`
      blob.style.width = `${box[2] + growX}px`
      blob.style.height = `${box[3] + growY}px`
    }

    const jump = () => {
      cancelAnimationFrame(frame)
      frame = 0
      velocity = [0, 0]
      box = [...target]
      draw()
    }

    // Solves a critically damped spring for the time that passed, so it is the
    // same at any frame rate.
    const step = (now: number) => {
      const time = Math.max(0, now - lastTime) / 1000
      lastTime = now
      const left = Math.exp(-speed * time)
      for (const axis of [0, 1]) {
        const offset = box[axis] - target[axis]
        const push = velocity[axis] + speed * offset
        box[axis] = target[axis] + (offset + push * time) * left
        velocity[axis] = (velocity[axis] - speed * push * time) * left
        const size = axis + 2
        box[size] = target[size] + (box[size] - target[size]) * left
      }
      if (
        box.every((value, i) => Math.abs(value - target[i]) < 0.1) &&
        velocity.every((value) => Math.abs(value) < 5)
      )
        return jump()
      draw()
      frame = requestAnimationFrame(step)
    }

    const place = (resized = false) => {
      const next =
        (hovered?.isConnected && hovered.matches(items) ? hovered : null) ??
        (rest ? list.querySelector(rest) : null)
      if (!next) {
        item = null
        // The pointer leaves one item just before it enters the next, so the
        // blob waits a moment before it goes.
        blob.style.transitionDelay = "50ms"
        blob.style.opacity = "0"
        return
      }
      if (next === item && !resized) return

      const slides =
        !resized &&
        getComputedStyle(blob).opacity !== "0" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      item = next
      target = measure(next)
      blob.style.transitionDelay = "0ms"
      blob.style.opacity = "1"

      if (!slides) jump()
      else if (!frame) {
        lastTime = performance.now()
        frame = requestAnimationFrame(step)
      }
    }

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      hovered = (event.target as Element).closest(items)
      place()
    }
    const onPointerLeave = () => {
      hovered = null
      place()
    }
    list.addEventListener("pointerover", onPointerOver)
    list.addEventListener("pointerleave", onPointerLeave)

    // A click can make the item under the pointer the active one.
    const changes = new MutationObserver(() => place())
    changes.observe(list, {
      subtree: true,
      childList: true,
      attributeFilter: ["aria-current", "data-state"],
    })

    // The first call only reports the current size.
    let size = `${list.offsetWidth}x${list.offsetHeight}`
    const resizes = new ResizeObserver(() => {
      const next = `${list.offsetWidth}x${list.offsetHeight}`
      if (size === next) return
      size = next
      place(true)
    })
    resizes.observe(list)

    return () => {
      cancelAnimationFrame(frame)
      list.removeEventListener("pointerover", onPointerOver)
      list.removeEventListener("pointerleave", onPointerLeave)
      changes.disconnect()
      resizes.disconnect()
    }
  }, [items, rest])

  return (
    <Comp
      ref={ref as React.RefObject<HTMLLIElement & HTMLSpanElement>}
      aria-hidden
      data-slot="hover-highlight"
      className={cn(
        "pointer-events-none absolute top-0 left-0 list-none rounded-full bg-accent opacity-0 transition-opacity duration-120 ease-linear",
        className
      )}
    />
  )
}

export { HoverHighlight }
