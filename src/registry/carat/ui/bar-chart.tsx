"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type BarChartItem = { label: string; value: number }

/**
 * One value over time, such as money for each day. The pointer, a finger or the
 * arrow keys show the value of a bar. Values below zero are not supported.
 */
function BarChart({
  className,
  label,
  data,
  formatValue = String,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** What the bars are, for screen readers. */
  label: string
  data: BarChartItem[]
  formatValue?: (value: number) => string
}) {
  const [index, setIndex] = React.useState<number | null>(null)
  const top = Math.max(0, ...data.map((item) => item.value))
  const getHeight = (value: number) =>
    top > 0 ? Math.max(0, value / top) * 100 : 0
  const active = index === null ? null : data[index]

  const onPoint = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const x = isRtl ? box.right - event.clientX : event.clientX - box.left
    const next = Math.floor((x / box.width) * data.length)
    setIndex(Math.min(data.length - 1, Math.max(0, next)))
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const forward = isRtl ? "ArrowLeft" : "ArrowRight"
    const back = isRtl ? "ArrowRight" : "ArrowLeft"
    const last = data.length - 1
    const next = {
      [forward]: index === null ? 0 : Math.min(last, index + 1),
      [back]: index === null ? last : Math.max(0, index - 1),
      Home: 0,
      End: last,
      Escape: null,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setIndex(next)
  }

  if (data.length === 0) return null

  const center = index === null ? 50 : ((index + 0.5) / data.length) * 100

  return (
    <div
      data-slot="bar-chart"
      className={cn(
        "flex min-w-0 flex-col gap-4 text-xs/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    >
      <div
        role="group"
        aria-label={label}
        tabIndex={0}
        className="relative flex h-33 touch-pan-y items-end rounded-sm outline-offset-4 outline-ring focus-visible:outline-2"
        onPointerDown={onPoint}
        onPointerMove={onPoint}
        onPointerLeave={() => setIndex(null)}
        onPointerCancel={() => setIndex(null)}
        onKeyDown={onKeyDown}
        onBlur={() => setIndex(null)}
      >
        {data.map((item, i) => (
          <span
            key={i}
            aria-hidden
            className="flex h-full min-w-0 flex-1 items-end justify-center"
          >
            <span
              data-slot="bar"
              style={{ height: `${getHeight(item.value)}%` }}
              className={cn(
                "w-7/10 max-w-10 rounded-t-sm bg-primary transition-[opacity,height] duration-200 ease-out motion-reduce:transition-none",
                index !== null && index !== i && "opacity-35"
              )}
            />
          </span>
        ))}
        <span
          data-slot="bar-chart-tooltip"
          role="status"
          style={{
            // Stays inside the chart next to the first and the last bar.
            insetInlineStart: `clamp(2.75rem, ${center}%, 100% - 2.75rem)`,
            bottom: `min(calc(${getHeight(active?.value ?? 0)}% + 8px), 100% - 2rem)`,
          }}
          className={cn(
            "pointer-events-none absolute flex -translate-x-1/2 flex-col rounded-xl bg-popover px-2.5 py-1.5 whitespace-nowrap shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12))] rtl:translate-x-1/2",
            "transition-[inset-inline-start,bottom,opacity] duration-150 ease-out motion-reduce:transition-none",
            !active && "opacity-0"
          )}
        >
          {active && (
            <>
              <span>{active.label}</span>
              <span className="text-[15px]/5 font-semibold text-foreground tabular-nums">
                {formatValue(active.value)}
              </span>
            </>
          )}
        </span>
      </div>
      <div aria-hidden className="flex justify-between gap-4">
        <span>{data[0].label}</span>
        {data.length > 1 && <span>{data[data.length - 1].label}</span>}
      </div>
      <ul className="sr-only">
        {data.map((item, i) => (
          <li key={i}>{`${item.label}: ${formatValue(item.value)}`}</li>
        ))}
      </ul>
    </div>
  )
}

export { BarChart, type BarChartItem }
