import * as React from "react"

import { cn } from "@/lib/utils"
import { getCurve, type CurvePoint } from "@/registry/carat/lib/curve"

const tones = {
  up: "text-[color:var(--success,var(--primary))]",
  down: "text-[color:var(--danger,var(--destructive))]",
  flat: "text-muted-foreground",
}

/** The way a number went, small enough for a row. The number itself is beside it. */
function Sparkline({
  className,
  values,
  label,
  tone,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  /** From the oldest to the newest. */
  values: number[]
  /** For screen readers. Leave it out where text beside it says the same. */
  label?: string
  /** The color. It follows from the first and the last value by default. */
  tone?: keyof typeof tones
}) {
  if (values.length < 2) return null

  const first = values[0]
  const newest = values[values.length - 1]
  const lowest = values.reduce((a, b) => Math.min(a, b))
  const highest = values.reduce((a, b) => Math.max(a, b))
  // A change of less than a hundredth stays small, as it is.
  const height = Math.max(highest - lowest, Math.abs(highest) * 0.01) || 1
  const middle = (highest + lowest) / 2
  // The lowest value is above the end of the color.
  const points = values.map((value, i): CurvePoint => [
    (i / (values.length - 1)) * 100,
    35 - ((value - middle) / height) * 70,
  ])
  const { path, area } = getCurve(points)

  return (
    <span
      data-slot="sparkline"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "rtl:[--chart-side:-1] [&[dir=ltr]]:[--chart-side:1]",
        "relative block h-9 w-24 shrink-0 pt-1.5 pe-1.5",
        tones[tone ?? (newest > first ? "up" : newest < first ? "down" : "flat")],
        className
      )}
      {...props}
    >
      <span className="relative block size-full scale-x-(--chart-side,1)">
        <span
          style={{ clipPath: area }}
          className="absolute inset-0 bg-linear-to-b from-current/25 to-transparent"
        />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          style={{ top: `${points[points.length - 1][1]}%` }}
          className="absolute left-full size-1.5 -translate-1/2 rounded-full bg-current"
        />
      </span>
    </span>
  )
}

export { Sparkline }
