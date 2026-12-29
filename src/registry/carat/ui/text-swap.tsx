"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type Swap = {
  text: string
  /** What it takes the place of, until that has left. */
  old: string | null
  /** 1 when the new one comes from below, -1 when it comes from above. */
  direction: 1 | -1
  id: number
}

/**
 * A short text that changes, such as a label or a number. The old one leaves
 * and the new one takes its place.
 */
function TextSwap({
  className,
  children,
  direction = 1,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  children: string
  /** Where it goes: 1 is up, -1 is down. */
  direction?: 1 | -1
}) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const width = React.useRef(0)
  const [swap, setSwap] = React.useState<Swap>({
    text: children,
    old: null,
    direction,
    id: 0,
  })
  if (children !== swap.text)
    setSwap({ text: children, old: swap.text, direction, id: swap.id + 1 })

  // What stands beside it moves along, in place of jumping.
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const before = width.current
    width.current = element.offsetWidth
    if (
      swap.id === 0 ||
      before === width.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    const move = element.animate(
      [{ width: `${before}px` }, { width: `${width.current}px` }],
      { duration: 250, easing: "cubic-bezier(0.32,0.72,0,1)" }
    )
    return () => move.cancel()
  }, [swap.id])

  const style = { "--swap-shift": `${swap.direction * 0.5}em` }

  return (
    <span
      ref={ref}
      data-slot="text-swap"
      style={style as React.CSSProperties}
      className={cn("relative inline-block whitespace-pre", className)}
      {...props}
    >
      <span
        key={swap.id}
        className={cn(
          "inline-block",
          swap.id > 0 &&
            "motion-safe:animate-[text-swap-in_250ms_cubic-bezier(0.32,0.72,0,1)]"
        )}
      >
        {swap.text}
      </span>
      {swap.old !== null && (
        <span
          key={`old-${swap.id}`}
          aria-hidden
          onAnimationEnd={() =>
            setSwap((now) => (now.id === swap.id ? { ...now, old: null } : now))
          }
          className="pointer-events-none absolute start-0 top-0 animate-[text-swap-out_200ms_ease-out_forwards] select-none motion-reduce:hidden"
        >
          {swap.old}
        </span>
      )}
    </span>
  )
}

export { TextSwap }
