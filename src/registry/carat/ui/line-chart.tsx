"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { getCurve, type CurvePoint } from "@/registry/carat/lib/curve"
import {
  ChartGhost,
  ChartLegend,
  ChartPlot,
  ChartTooltip,
  ChartValues,
  getColor,
  getNumber,
  useHighlight,
  withColor,
  type ChartItem,
  type ChartSeries,
} from "@/registry/carat/ui/chart-parts"

/**
 * How something changes over time. The pointer, a finger or the arrow keys show
 * the numbers of a moment. In a right-to-left page time goes to the left. Give
 * it `dir="ltr"` to keep it going to the right.
 */
function LineChart({
  className,
  label,
  data,
  series = [{ key: "value", label }],
  area = false,
  formatValue = String,
  min,
  max,
  ticks = 4,
  showGrid = true,
  showRange = false,
  showLast = false,
  loading = false,
  empty,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** What the lines are, for screen readers. */
  label: string
  /** From the oldest to the newest. A moment without a number is skipped. */
  data: ChartItem[]
  /** One line for each. Without it, there is one line of `value`. */
  series?: ChartSeries[]
  /** Colors the space under the line. With several, under the one that stands out. */
  area?: boolean
  formatValue?: (value: number) => string
  /** The number at the bottom. A bit under the lowest one by default. */
  min?: number
  /** The number at the top. A bit over the highest one by default. */
  max?: number
  /** How many labels there are under the chart. */
  ticks?: number
  showGrid?: boolean
  /** Writes the highest and the lowest number on the first line. */
  showRange?: boolean
  /** A dot at the newest number. */
  showLast?: boolean
  loading?: boolean
  /** Said while there is no data. */
  empty?: React.ReactNode
}) {
  const [index, setIndex] = React.useState<number | null>(null)
  const highlight = useHighlight()
  const { highlighted } = highlight

  const numbers = data.flatMap((item) =>
    series.flatMap(({ key }) => getNumber(item, key) ?? [])
  )

  if (loading || numbers.length === 0) {
    if (!loading && empty === undefined) return null
    return (
      <ChartGhost
        className={className}
        label={label}
        shape="line"
        loading={loading}
        {...props}
      >
        {empty}
      </ChartGhost>
    )
  }

  const lowest = numbers.reduce((a, b) => Math.min(a, b))
  const highest = numbers.reduce((a, b) => Math.max(a, b))
  // The labels of the range need more room than the line.
  const space = (highest - lowest) * (showRange ? 0.2 : 0.08) || 1
  const bottom = min ?? lowest - space
  const top = max ?? highest + space

  const last = data.length - 1
  const getX = (i: number) => (last > 0 ? (i / last) * 100 : 50)
  const getY = (value: number) =>
    top > bottom ? ((top - value) / (top - bottom)) * 100 : 50

  const lines = series.map((item, order) => {
    const values = data.flatMap((row, i) => {
      const value = getNumber(row, item.key)
      return value === null ? [] : [{ i, value }]
    })
    const points = values.map(({ i, value }): CurvePoint => [getX(i), getY(value)])
    // One number is a flat line.
    if (points.length === 1 && last === 0)
      points.splice(0, 1, [0, points[0][1]], [100, points[0][1]])
    return {
      ...item,
      color: getColor(item, order),
      values,
      curve: getCurve(points),
      isFaded: highlighted !== null && highlighted !== item.key,
    }
  })
  const filled = area
    ? lines.find((line) =>
        series.length === 1 ? true : line.key === highlighted
      )
    : undefined

  const active = index === null ? undefined : data[index]
  const rows = lines.flatMap((line) => {
    const value = getNumber(active, line.key)
    return value === null
      ? []
      : [{ key: line.key, label: line.label, color: line.color, value }]
  })

  const count = Math.min(Math.max(2, ticks), data.length)
  const labels = Array.from({ length: count }, (_, i) =>
    count > 1 ? Math.round((i * last) / (count - 1)) : 0
  )

  const range = showRange
    ? [
        lines[0].values.reduce((a, b) => (b.value > a.value ? b : a)),
        lines[0].values.reduce((a, b) => (b.value < a.value ? b : a)),
      ].filter(({ value }, i, both) => i === 0 || value !== both[0].value)
    : []

  return (
    <div
      data-slot="line-chart"
      className={cn(
        "rtl:[--chart-side:-1] [&[dir=ltr]]:[--chart-side:1]",
        "flex min-w-0 flex-col gap-3 text-xs/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    >
      <ChartPlot
        aria-label={label}
        snap="point"
        count={data.length}
        index={index}
        onIndexChange={setIndex}
        // Room for the last dot at the edge of a screen.
        className={cn(showLast && "me-4")}
      >
        {showGrid &&
          [0, 1, 2].map((i) => (
            <span
              key={i}
              aria-hidden
              style={{ top: `${(i * 100) / 3}%` }}
              className="absolute inset-x-0 h-px bg-border"
            />
          ))}
        <div
          aria-hidden
          className="absolute inset-0 isolate animate-[chart-reveal_0.9s_cubic-bezier(0.4,0,0.2,1)] motion-reduce:animate-none scale-x-(--chart-side,1)"
        >
          {filled && (
            <div
              key={filled.key}
              data-slot="line-chart-area"
              style={{
                ...withColor(filled.color),
                clipPath: filled.curve.area,
              }}
              className={cn(
                "absolute inset-0 mask-linear-180 mask-linear-from-0% mask-linear-to-100%",
                "bg-[radial-gradient(color-mix(in_oklab,var(--chart-color)_45%,transparent)_0.9px,transparent_1.2px),linear-gradient(color-mix(in_oklab,var(--chart-color)_32%,transparent))] bg-size-[11px_11px,auto]"
              )}
            />
          )}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {/* The first series is on top. */}
            {lines.toReversed().map((line) => (
              <path
                key={line.key}
                data-slot="line-chart-line"
                d={line.curve.path}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={withColor(line.color)}
                className={cn(
                  "stroke-(--chart-color) transition-opacity duration-200",
                  line.muted ? "stroke-[2.5px]" : "stroke-[3px]",
                  line.isFaded && "opacity-25"
                )}
              />
            ))}
          </svg>
          {/* A shadow in the color of the line. Apart from it, since Safari cuts
              a filter inside a stretched picture. */}
          {lines
            .filter((line) => !line.muted && !line.isFaded)
            .map((line) => (
              <svg
                key={line.key}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                style={withColor(line.color)}
                className="absolute inset-0 -z-1 size-full translate-y-1.5 overflow-visible opacity-30 blur-[6px]"
              >
                <path
                  d={line.curve.path}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  className="stroke-(--chart-color) stroke-[5px]"
                />
              </svg>
            ))}
        </div>
        {index === null && range.map(({ i, value }, order) => (
          <span
            key={order}
            aria-hidden
            style={{
              insetInlineStart: `clamp(2rem, ${getX(i)}%, 100% - 2rem)`,
              top: `${getY(value)}%`,
            }}
            className={cn(
              "absolute translate-x-[calc(-50%*var(--chart-side,1))] tabular-nums",
              order === 0 ? "-mt-7" : "mt-3"
            )}
          >
            {formatValue(value)}
          </span>
        ))}
        {index !== null && active && (
          <span
            aria-hidden
            style={{
              ...withColor(lines[0].color),
              insetInlineStart: `${getX(index)}%`,
              top: `${rows.length ? Math.min(...rows.map((row) => getY(row.value))) : 0}%`,
            }}
            className="absolute bottom-0 w-0.5 translate-x-[calc(-50%*var(--chart-side,1))] rounded-full bg-linear-to-b from-(--chart-color)/45 to-(--chart-color)/15"
          />
        )}
        {lines.map((line) => {
          const newest = line.values[line.values.length - 1]
          const value =
            index !== null
              ? getNumber(active, line.key)
              : showLast && !line.muted
                ? newest?.value
                : null
          if (value === null || value === undefined || line.isFaded) return null
          return (
            <span
              key={line.key}
              aria-hidden
              style={{
                ...withColor(line.color),
                insetInlineStart: `${getX(index ?? newest.i)}%`,
                top: `${getY(value)}%`,
              }}
              className="absolute size-3 -translate-y-1/2 translate-x-[calc(-50%*var(--chart-side,1))] rounded-full border-2 border-[var(--surface-card,var(--card))] bg-(--chart-color) bg-clip-padding ring-6 ring-(--chart-color)/20"
            />
          )
        })}
        <ChartTooltip
          label={rows.length ? active?.label : undefined}
          x={index === null ? 50 : getX(index)}
          y={rows.length ? 100 - getY(rows[0].value) : 0}
          highlighted={highlighted}
          rows={rows.map((row) => ({ ...row, value: formatValue(row.value) }))}
        />
      </ChartPlot>
      {ticks > 0 && (
        <div aria-hidden className={cn("relative h-4", showLast && "me-4")}>
          {labels.map((i, order) => (
            <span
              key={order}
              style={
                order === count - 1 && count > 1
                  ? { insetInlineEnd: 0 }
                  : { insetInlineStart: `${order === 0 ? 0 : getX(i)}%` }
              }
              className={cn(
                "absolute whitespace-nowrap",
                order > 0 &&
                  order < count - 1 &&
                  "translate-x-[calc(-50%*var(--chart-side,1))]"
              )}
            >
              {data[i].label}
            </span>
          ))}
        </div>
      )}
      {series.length > 1 && (
        <ChartLegend series={series} highlight={highlight} />
      )}
      <ChartValues data={data} series={series} formatValue={formatValue} />
    </div>
  )
}

export { LineChart, type ChartItem as LineChartItem, type ChartSeries }
