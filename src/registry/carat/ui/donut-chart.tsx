"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  ChartKey,
  chartColors,
  withColor,
} from "@/registry/carat/ui/chart-parts"

type DonutChartItem = {
  label: string
  value: number
  /** Any CSS color. The colors of the theme by default, in their order. */
  color?: string
}

const [outer, inner, corner, gap] = [100, 74, 5, 4]

const at = (radius: number, angle: number) =>
  `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`

/** A part of the ring. A stroke in the same color makes its corners round. */
function getSlice(start: number, end: number) {
  const [far, near] = [outer - corner, inner + corner]
  const middle = (start + end) / 2
  const edge = (radius: number) => {
    const inset = (corner + gap / 2) / radius
    // A very small part becomes a dot.
    return end - start > inset * 2
      ? [start + inset, end - inset]
      : [middle - 0.001, middle + 0.001]
  }
  const [farStart, farEnd] = edge(far)
  const [nearStart, nearEnd] = edge(near)
  const isLong = farEnd - farStart > Math.PI ? 1 : 0
  return `M${at(far, farStart)}A${far} ${far} 0 ${isLong} 1 ${at(far, farEnd)}L${at(near, nearEnd)}A${near} ${near} 0 ${isLong} 0 ${at(near, nearStart)}Z`
}

function formatShare(share: number) {
  if (share > 0 && share < 0.01) return "<1%"
  return `${Math.round(share * 100)}%`
}

/**
 * The parts of a whole, and how much each one is. It has five colors, so from
 * the sixth part on, the smallest ones become one.
 */
function DonutChart({
  className,
  label,
  data,
  formatValue = String,
  othersLabel = "Others",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** What the whole is, for screen readers. */
  label: string
  /** From the largest to the smallest reads best. */
  data: DonutChartItem[]
  formatValue?: (value: number) => string
  /** The name of the parts that became one. */
  othersLabel?: string
}) {
  const [picked, setPicked] = React.useState<number | null>(null)

  const positive = data.filter((item) => item.value > 0)
  const most = chartColors.length
  const small =
    positive.length > most
      ? positive.toSorted((a, b) => b.value - a.value).slice(most - 1)
      : []
  const parts = positive.filter((item) => !small.includes(item))
  if (small.length)
    parts.push({
      label: othersLabel,
      value: small.reduce((sum, item) => sum + item.value, 0),
    })
  const total = parts.reduce((sum, item) => sum + item.value, 0)
  if (total <= 0) return null

  const largest = parts.reduce(
    (best, item, i) => (item.value > parts[best].value ? i : best),
    0
  )
  const shown = parts[picked ?? largest] ?? parts[largest]
  const slices = parts.map((item, i) => {
    const before = parts.slice(0, i).reduce((sum, part) => sum + part.value, 0)
    const angle = (value: number) => (value / total - 0.25) * 2 * Math.PI
    return {
      ...item,
      color: item.color ?? chartColors[i],
      start: angle(before),
      end: angle(before + item.value),
    }
  })

  const hoverProps = (i: number) => ({
    onPointerEnter: () => setPicked(i),
    onPointerDown: () => setPicked(i),
    onPointerLeave: (event: React.PointerEvent) =>
      event.pointerType === "mouse" && setPicked(null),
  })

  return (
    <div
      data-slot="donut-chart"
      role="group"
      aria-label={label}
      className={cn(
        "rtl:[--chart-side:-1] [&[dir=ltr]]:[--chart-side:1]",
        "flex min-w-0 flex-col items-center gap-6",
        className
      )}
      {...props}
    >
      <div
        aria-hidden
        className="relative aspect-square w-(--chart-height,13.25rem) max-w-full"
      >
        <svg
          viewBox={`${-outer} ${-outer} ${outer * 2} ${outer * 2}`}
          className="size-full animate-[chart-turn_0.7s_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none scale-x-(--chart-side,1)"
        >
          {slices.map((slice, i) =>
            slices.length === 1 ? (
              <circle
                key={i}
                r={(outer + inner) / 2}
                fill="none"
                strokeWidth={outer - inner}
                style={withColor(slice.color)}
                className="stroke-(--chart-color)"
              />
            ) : (
              <path
                key={i}
                data-slot="donut-chart-slice"
                d={getSlice(slice.start, slice.end)}
                strokeWidth={corner * 2}
                strokeLinejoin="round"
                style={withColor(slice.color)}
                className={cn(
                  "fill-(--chart-color) stroke-(--chart-color) transition-opacity duration-200",
                  picked !== null && picked !== i && "opacity-30"
                )}
                {...hoverProps(i)}
              />
            )
          )}
        </svg>
        <div className="pointer-events-none absolute inset-[18%] flex flex-col items-center justify-center text-center">
          <span className="max-w-full truncate text-[13px]/4 font-medium text-muted-foreground">
            {shown.label}
          </span>
          <span className="text-[30px]/9 font-extrabold">
            {formatShare(shown.value / total)}
          </span>
        </div>
      </div>
      <ul className="flex w-full flex-col text-[15px]/5 font-medium">
        {slices.map((slice, i) => (
          <li
            key={i}
            className={cn(
              "flex items-center gap-2 py-1.25 transition-opacity duration-200",
              picked !== null && picked !== i && "opacity-50"
            )}
            {...hoverProps(i)}
          >
            <ChartKey color={slice.color} />
            <span className="min-w-0 truncate">{slice.label}</span>
            <span className="text-[13px]/5 text-muted-foreground tabular-nums">
              {formatShare(slice.value / total)}
            </span>
            <span className="ms-auto ps-2 font-bold tabular-nums">
              {formatValue(slice.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export { DonutChart, type DonutChartItem }
