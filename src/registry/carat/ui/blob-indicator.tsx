"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const leading = "220ms cubic-bezier(0.25, 1, 0.5, 1)"
const trailing = "420ms cubic-bezier(0.5, 0, 0.15, 1.15)"

/**
 * One pill that moves between the items of a list like a blob. The edge facing
 * the new item runs ahead, so the pill stretches, then the other edge catches
 * up. It has to be a single shape, because two translucent pills look darker
 * where they meet. Put it first in a positioned list whose items are positioned
 * too. The list gets data-indicator once the pill is there, so the active item
 * can draw its own fill until then.
 */
function BlobIndicator({
  as: Comp = "span",
  active,
  items = active,
  className,
}: {
  /** Use "li" in a list element. */
  as?: "span" | "li"
  /** A selector for the active item. */
  active: string
  /** A selector for everything whose size can move the pill. */
  items?: string
  className?: string
}) {
  const ref = React.useRef<HTMLElement>(null)

  React.useLayoutEffect(() => {
    const pill = ref.current
    const list = pill?.parentElement
    if (!pill || !list) return

    let previous: DOMRect | undefined

    const place = (moved: boolean) => {
      const item = list.querySelector<HTMLElement>(active)
      pill.hidden = !item
      if (!item) {
        previous = undefined
        return
      }

      // Rects keep fractions of a pixel. Dividing by the scale keeps them right
      // inside a dialog that is still zooming in.
      const outer = list.getBoundingClientRect()
      const inner = item.getBoundingClientRect()
      const scale = outer.width / list.offsetWidth || 1
      const next = new DOMRect(
        (inner.x - outer.x) / scale,
        (inner.y - outer.y) / scale,
        inner.width / scale,
        inner.height / scale
      )
      const from = previous
      // Another part of the list changed, such as a menu that opened.
      if (
        moved &&
        from &&
        Math.abs(from.x - next.x) < 0.5 &&
        Math.abs(from.y - next.y) < 0.5 &&
        Math.abs(from.width - next.width) < 0.5
      )
        return
      const animate =
        moved &&
        !!from?.width &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches

      if (animate) {
        const right = next.x > from.x
        const down = next.y > from.y
        pill.style.transition = [
          `left ${right ? trailing : leading}`,
          `right ${right ? leading : trailing}`,
          `top ${down ? trailing : leading}`,
          `bottom ${down ? leading : trailing}`,
        ].join()
        // A stretched blob gets thinner, then springs back. In a column the
        // width stays, since narrowing a wide pill only looks unsteady.
        if (next.y === from.y) {
          pill.animate(
            { scale: ["1 1", "1 0.84", "1 1"], offset: [0, 0.4, 1] },
            { duration: 420, easing: "ease-out" }
          )
        }
      } else {
        pill.style.transition = "none"
      }

      pill.style.left = `${next.left}px`
      pill.style.right = `${outer.width / scale - next.right}px`
      pill.style.top = `${next.top}px`
      pill.style.bottom = `${outer.height / scale - next.bottom}px`
      previous = next

      if (moved) {
        const scroller = list.parentElement
        if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return
        const view = scroller.getBoundingClientRect()
        const box = item.getBoundingClientRect()
        scroller.scrollBy({
          left: box.left + box.width / 2 - view.left - view.width / 2,
          behavior: animate ? "smooth" : "auto",
        })
      }
    }

    // The first call of a resize observer only reports the current sizes, which
    // must not cut a running animation short.
    const sizes = new WeakMap<Element, string>()
    const resizes = new ResizeObserver((entries) => {
      let changed = false
      for (const { target } of entries) {
        const { offsetWidth, offsetHeight } = target as HTMLElement
        const size = `${offsetWidth}x${offsetHeight}`
        if (sizes.get(target) !== size) changed = true
        sizes.set(target, size)
      }
      if (changed) place(false)
    })
    const observeSizes = () => {
      resizes.disconnect()
      for (const node of [list, ...list.querySelectorAll(items)]) {
        resizes.observe(node)
      }
    }

    const changes = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeSizes()
      place(records.some((record) => record.type === "attributes"))
    })
    changes.observe(list, {
      subtree: true,
      childList: true,
      attributeFilter: ["data-state", "aria-current"],
    })

    place(false)
    observeSizes()
    list.dataset.indicator = ""

    return () => {
      changes.disconnect()
      resizes.disconnect()
      delete list.dataset.indicator
    }
  }, [active, items])

  return (
    <Comp
      ref={ref as React.RefObject<HTMLLIElement & HTMLSpanElement>}
      hidden
      aria-hidden
      data-slot="blob-indicator"
      className={cn(
        "pointer-events-none absolute list-none rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] [&[hidden]]:hidden",
        className
      )}
    />
  )
}

export { BlobIndicator }
