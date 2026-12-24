"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { inputFill } from "@/registry/carat/ui/input"

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn(
        "flex min-w-0 flex-col gap-4 data-[orientation=vertical]:flex-row",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "flex w-fit max-w-full shrink-0 rounded-[17px]",
  {
    variants: {
      variant: {
        default: cn("p-[3px]", inputFill),
        line: "",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

// The tabs scroll inside the bar when they do not fit, so its round ends stay in
// place. The scroller's extra padding on touch screens keeps the 44px hit areas
// of the tabs from being clipped.
function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <div
      data-slot="tabs-bar"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
    >
      <div
        data-slot="tabs-scroller"
        className="col-span-full min-w-0 flex-1 [scrollbar-width:none] overflow-x-auto rounded-[14px] pointer-coarse:-my-2 pointer-coarse:py-2 [&::-webkit-scrollbar]:hidden"
      >
        <TabsPrimitive.List
          data-slot="tabs-list"
          className="relative flex w-max min-w-full gap-2 data-[orientation=vertical]:flex-col"
          {...props}
        >
          <TabsIndicator />
          {children}
        </TabsPrimitive.List>
      </div>
    </div>
  )
}

const activeFill =
  "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]"

const leading = "220ms cubic-bezier(0.25, 1, 0.5, 1)"
const trailing = "420ms cubic-bezier(0.5, 0, 0.15, 1.15)"

// One pill that moves between tabs like a blob. The edge facing the new tab
// runs ahead, so the pill stretches, then the other edge catches up. It has to
// be a single shape, because two translucent pills look darker where they meet.
function TabsIndicator() {
  const ref = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const pill = ref.current
    const list = pill?.parentElement
    if (!pill || !list) return

    let previous: DOMRect | undefined

    const place = (moved: boolean) => {
      const tab = list.querySelector<HTMLElement>(
        "[role=tab][data-state=active]"
      )
      pill.hidden = !tab
      if (!tab) {
        previous = undefined
        return
      }

      // Rects keep fractions of a pixel. Dividing by the scale keeps them right
      // inside a dialog that is still zooming in.
      const outer = list.getBoundingClientRect()
      const inner = tab.getBoundingClientRect()
      const scale = outer.width / list.offsetWidth || 1
      const next = new DOMRect(
        (inner.x - outer.x) / scale,
        (inner.y - outer.y) / scale,
        inner.width / scale,
        inner.height / scale
      )
      const from = previous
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
        const box = tab.getBoundingClientRect()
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
      for (const node of [list, ...list.querySelectorAll("[role=tab]")]) {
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
      attributeFilter: ["data-state"],
    })

    place(false)
    observeSizes()
    list.dataset.indicator = ""

    return () => {
      changes.disconnect()
      resizes.disconnect()
      delete list.dataset.indicator
    }
  }, [])

  return (
    <span
      ref={ref}
      hidden
      aria-hidden
      data-slot="tabs-indicator"
      className={cn(
        "pointer-events-none absolute rounded-full [&[hidden]]:hidden",
        activeFill
      )}
    />
  )
}

// Until the indicator has measured the tabs, the active tab draws its own fill.
// Only the text color fades: a fading fill would overlap the indicator.
function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-7 flex-1 items-center data-[orientation=vertical]:flex-none justify-center gap-1 rounded-full px-3 text-[15px]/5 font-semibold whitespace-nowrap text-muted-foreground select-none",
        "transition-[color] duration-150 ease-linear hover:text-foreground",
        "data-[state=active]:text-[color:var(--primary-tint-foreground,var(--primary))]",
        "[[data-slot=tabs-list]:not([data-indicator])_&]:data-[state=active]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
        "inset-ring-ring outline-hidden focus-visible:inset-ring-2",
        "disabled:pointer-events-none disabled:opacity-40",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:-inset-y-2",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
