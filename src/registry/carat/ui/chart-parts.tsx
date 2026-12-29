"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** The label of a moment or a group, and its number for each series. */
type ChartItem = {
  label: string
  /** The number, or one number for each key of the series. */
  [key: string]: string | number | boolean | null | undefined
}

type ChartSeries = {
  /** Where its numbers are in each item. */
  key: string
  label: string
  /** Any CSS color. The colors of the theme by default, in their order. */
  color?: string
  /** Gray, for what the others are compared with. */
  muted?: boolean
}

type ChartColor = React.CSSProperties & { "--chart-color": string }

const chartColors = [1, 2, 3, 4, 5].map((n) => `var(--chart-${n},var(--primary))`)

const getColor = (series: ChartSeries, index: number) =>
  series.muted
    ? "color-mix(in oklab, var(--muted-foreground) 50%, transparent)"
    : (series.color ?? chartColors[Math.min(index, chartColors.length - 1)])

const withColor = (color: string): ChartColor => ({ "--chart-color": color })

const getNumber = (item: ChartItem | undefined, key: string) => {
  const value = item?.[key]
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

/** Which series stands out: the one under the pointer, or else the one pressed. */
function useHighlight() {
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [pressed, setPressed] = React.useState<string | null>(null)
  return { highlighted: hovered ?? pressed, pressed, setHovered, setPressed }
}

/**
 * Where the numbers are drawn. The pointer, a finger or the arrow keys pick a
 * place in it.
 */
function ChartPlot({
  className,
  count,
  index,
  onIndexChange,
  snap,
  ...props
}: React.ComponentProps<"div"> & {
  count: number
  index: number | null
  onIndexChange: (index: number | null) => void
  /** A band has its place in the middle, and points go from edge to edge. */
  snap: "band" | "point"
}) {
  const last = count - 1

  const onPoint = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const x = isRtl ? box.right - event.clientX : event.clientX - box.left
    const share = x / box.width
    const next =
      snap === "band" ? Math.floor(share * count) : Math.round(share * last)
    onIndexChange(Math.min(last, Math.max(0, next)))
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const forward = isRtl ? "ArrowLeft" : "ArrowRight"
    const back = isRtl ? "ArrowRight" : "ArrowLeft"
    const next = {
      [forward]: index === null ? 0 : Math.min(last, index + 1),
      [back]: index === null ? last : Math.max(0, index - 1),
      Home: 0,
      End: last,
      Escape: null,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onIndexChange(next)
  }

  return (
    <div
      data-slot="chart-plot"
      role="group"
      tabIndex={0}
      className={cn(
        "relative h-(--chart-height,11.25rem) touch-pan-y rounded-sm outline-offset-4 outline-ring focus-visible:outline-2",
        className
      )}
      onPointerDown={onPoint}
      onPointerMove={onPoint}
      onPointerLeave={() => onIndexChange(null)}
      onPointerCancel={() => onIndexChange(null)}
      onKeyDown={onKeyDown}
      onBlur={() => onIndexChange(null)}
      {...props}
    />
  )
}

type ChartTooltipRow = {
  key: string
  label: string
  value: string
  color: string
}

/** Above one number, or beside the place when there are several. */
function ChartTooltip({
  label,
  rows,
  highlighted,
  x,
  y,
}: {
  /** Nothing is shown without it. */
  label?: string
  rows: ChartTooltipRow[]
  highlighted?: string | null
  /** From the start of the plot, from 0 to 100. */
  x: number
  /** From the bottom of the plot, from 0 to 100. */
  y: number
}) {
  const isAbove = rows.length < 2
  const isAfter = x <= 50

  return (
    <div
      data-slot="chart-tooltip"
      role="status"
      style={
        isAbove
          ? {
              // Stays inside the chart next to the first and the last place.
              insetInlineStart: `clamp(3rem, ${x}%, 100% - 3rem)`,
              bottom: `min(calc(${y}% + 14px), 100% - 1.5rem)`,
            }
          : { insetInlineStart: `${x}%`, top: 0 }
      }
      className={cn(
        "pointer-events-none absolute z-1 flex flex-col gap-0.5 rounded-[calc(var(--radius-row,18px)-4px)] bg-popover px-3 py-2 whitespace-nowrap [backdrop-filter:var(--glass,none)] shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12)),inset_0_1px_0_var(--glass-edge,transparent),inset_0_0_0_1px_var(--glass-rim,transparent)]",
        "transition-[inset-inline-start,bottom,opacity,translate] duration-150 ease-out motion-reduce:transition-none",
        isAbove
          ? "translate-x-[calc(-50%*var(--chart-side,1))]"
          : isAfter
            ? "translate-x-[calc(1rem*var(--chart-side,1))]"
            : "translate-x-[calc((-100%-1rem)*var(--chart-side,1))]",
        label === undefined && "opacity-0"
      )}
    >
      {label !== undefined && (
        <>
          <span>{label}</span>
          {rows.map((row) => (
            <span
              key={row.key}
              className={cn(
                "flex items-center gap-1.5 text-[13px]/5 transition-opacity duration-150",
                highlighted && highlighted !== row.key && "opacity-50"
              )}
            >
              {!isAbove && (
                <>
                  <ChartKey color={row.color} />
                  <span className="grow pe-2">{row.label}</span>
                </>
              )}
              <span className="text-[15px]/5 font-semibold text-foreground tabular-nums">
                {row.value}
              </span>
            </span>
          ))}
        </>
      )}
    </div>
  )
}

/** The color of a series beside its name. */
function ChartKey({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      style={{ background: color }}
      className="size-2.5 shrink-0 rounded-full"
    />
  )
}

/** The names of the series. One that is pressed stands out, until it is pressed again. */
function ChartLegend({
  series,
  highlight,
}: {
  series: ChartSeries[]
  highlight: ReturnType<typeof useHighlight>
}) {
  const { highlighted, pressed, setHovered, setPressed } = highlight

  return (
    <div data-slot="chart-legend" className="-ms-2.5 flex flex-wrap gap-1">
      {series.map((item, index) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={pressed === item.key}
          onPointerEnter={(event) =>
            event.pointerType === "mouse" && setHovered(item.key)
          }
          onPointerLeave={() => setHovered(null)}
          onClick={() => setPressed(pressed === item.key ? null : item.key)}
          className={cn(
            "relative flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px]/4 outline-ring transition-[opacity,background-color,color] duration-150 focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0",
            highlighted === item.key
              ? "bg-[var(--primary-tint,var(--accent))] text-[color:var(--primary-tint-foreground,var(--accent-foreground))]"
              : highlighted && "opacity-60"
          )}
        >
          <ChartKey color={getColor(item, index)} />
          {item.label}
        </button>
      ))}
    </div>
  )
}

/** Every number as text, for screen readers. */
function ChartValues({
  data,
  series,
  formatValue,
}: {
  data: ChartItem[]
  series: ChartSeries[]
  formatValue: (value: number) => string
}) {
  return (
    <ul className="sr-only">
      {data.map((item, i) => (
        <li key={i}>
          {`${item.label}: ${series
            .flatMap(({ key, label }) => {
              const value = getNumber(item, key)
              if (value === null) return []
              const text = formatValue(value)
              return series.length > 1 ? `${label} ${text}` : text
            })
            .join(", ")}`}
        </li>
      ))}
    </ul>
  )
}

/** The shape of a chart in gray, while its numbers load or before there are any. */
function ChartGhost({
  className,
  label,
  shape,
  loading,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  label: string
  shape: "line" | "bars"
  loading: boolean
  /** Said in place of the numbers. */
  children?: React.ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn(
        "rtl:[--chart-side:-1] [&[dir=ltr]]:[--chart-side:1]",
        "flex min-w-0 flex-col gap-3 text-xs/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    >
      <div className="relative h-(--chart-height,11.25rem)">
        <div
          aria-hidden
          className={cn(
            "flex size-full items-end mask-linear-180 mask-linear-from-30% mask-linear-to-100%",
            loading && "animate-pulse motion-reduce:animate-none"
          )}
        >
          {shape === "line" ? (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="size-full fill-[var(--skeleton,var(--accent))] scale-x-(--chart-side,1)"
            >
              <path d="M0 68C6 60 10 56 15 56S24 66 30 66S40 46 46 46S55 58 61 58S71 38 77 38S86 48 90 46S97 34 100 28V100H0Z" />
            </svg>
          ) : (
            [45, 26, 58, 36, 72, 52, 42].map((height, i) => (
              <span key={i} className="flex h-full flex-1 items-end justify-center">
                <span
                  style={{ height: `${height}%` }}
                  className="w-7/10 max-w-10 rounded-[10px] bg-[var(--skeleton,var(--accent))]"
                />
              </span>
            ))
          )}
        </div>
        {!loading && (
          <p className="absolute inset-x-0 top-2 text-center text-[15px]/5 text-balance">
            {children}
          </p>
        )}
      </div>
      <div
        aria-hidden
        className={cn("flex h-4 items-center justify-between", !loading && "invisible")}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2.5 w-9 animate-pulse rounded-full bg-[var(--skeleton,var(--accent))] motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  )
}

export {
  ChartGhost,
  ChartKey,
  ChartLegend,
  ChartPlot,
  ChartTooltip,
  ChartValues,
  chartColors,
  getColor,
  getNumber,
  useHighlight,
  withColor,
  type ChartItem,
  type ChartSeries,
}
