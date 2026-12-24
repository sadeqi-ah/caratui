"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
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

type BarChartItem = ChartItem & {
  /** Its time is not over yet, so the bar can still grow. It gets stripes. */
  partial?: boolean
}

/**
 * Amounts side by side, such as money for each day. The pointer, a finger or
 * the arrow keys show the numbers of a bar. Values below zero are not supported.
 */
function BarChart({
  className,
  label,
  data,
  series = [{ key: "value", label }],
  formatValue = String,
  loading = false,
  empty,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** What the bars are, for screen readers. */
  label: string
  data: BarChartItem[]
  /** Parts of each bar, from the bottom. Without it, a bar is one `value`. */
  series?: ChartSeries[]
  formatValue?: (value: number) => string
  loading?: boolean
  /** Said while there is no data. */
  empty?: React.ReactNode
}) {
  const [index, setIndex] = React.useState<number | null>(null)
  const highlight = useHighlight()
  const { highlighted } = highlight

  if (loading || data.length === 0) {
    if (!loading && empty === undefined) return null
    return (
      <ChartGhost
        className={className}
        label={label}
        shape="bars"
        loading={loading}
        {...props}
      >
        {empty}
      </ChartGhost>
    )
  }

  const isStacked = series.length > 1
  const bars = data.map((item) => {
    const parts = series.flatMap((part, order) => {
      const value = getNumber(item, part.key)
      return value === null || value <= 0
        ? []
        : [{ ...part, value, color: getColor(part, order) }]
    })
    return { parts, total: parts.reduce((sum, { value }) => sum + value, 0) }
  })
  const top = Math.max(0, ...bars.map((bar) => bar.total))
  const getHeight = (value: number) => (top > 0 ? (value / top) * 100 : 0)

  const active = index === null ? undefined : data[index]
  // Short names fit under every bar. Of longer ones there is only room for two.
  const hasAllLabels =
    data.length <= 12 && data.every((item) => item.label.length <= 3)

  return (
    <div
      data-slot="bar-chart"
      className={cn(
        "rtl:[--chart-side:-1] [&[dir=ltr]]:[--chart-side:1]",
        "flex min-w-0 flex-col gap-3 text-xs/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    >
      <ChartPlot
        aria-label={label}
        snap="band"
        count={data.length}
        index={index}
        onIndexChange={setIndex}
      >
        <div aria-hidden className="flex size-full items-end">
          {bars.map(({ parts, total }, i) => (
            <span
              key={i}
              className="flex h-full min-w-0 flex-1 items-end justify-center"
            >
              <span
                data-slot="bar"
                style={{
                  height: `${getHeight(total)}%`,
                  animationDelay: `${Math.min(i * 40, 400)}ms`,
                }}
                className={cn(
                  "flex w-7/10 max-w-10 origin-bottom animate-[chart-grow_0.6s_cubic-bezier(0.22,1,0.36,1)_backwards] flex-col-reverse gap-[3px] transition-[opacity,height] duration-200 ease-out motion-reduce:animate-none motion-reduce:transition-none",
                  index !== null && index !== i && "opacity-40"
                )}
              >
                {parts.map((part) => (
                  <span
                    key={part.key}
                    style={{ ...withColor(part.color), flexGrow: part.value }}
                    className={cn(
                      "min-h-[3px] basis-0 transition-opacity duration-200 motion-reduce:transition-none",
                      isStacked ? "rounded-[7px]" : "rounded-[10px]",
                      data[i].partial
                        ? "bg-[repeating-linear-gradient(-45deg,color-mix(in_oklab,var(--chart-color)_55%,transparent)_0_2px,color-mix(in_oklab,var(--chart-color)_16%,transparent)_2.5px_5.5px,color-mix(in_oklab,var(--chart-color)_55%,transparent)_6px)]"
                        : isStacked
                          ? "bg-(--chart-color)"
                          : "bg-linear-to-t from-(--chart-color)/60 to-(--chart-color)",
                      highlighted && highlighted !== part.key && "opacity-25"
                    )}
                  />
                ))}
              </span>
            </span>
          ))}
        </div>
        <ChartTooltip
          label={active?.label}
          x={index === null ? 50 : ((index + 0.5) / data.length) * 100}
          y={index === null ? 0 : getHeight(bars[index].total)}
          highlighted={highlighted}
          rows={series.map((part, order) => ({
            key: part.key,
            label: part.label,
            color: getColor(part, order),
            value: formatValue(getNumber(active, part.key) ?? 0),
          }))}
        />
      </ChartPlot>
      <div aria-hidden className="flex justify-between">
        {hasAllLabels
          ? data.map((item, i) => (
              <span
                key={i}
                className={cn(
                  "min-w-0 flex-1 text-center transition-colors duration-150",
                  index === i && "text-foreground"
                )}
              >
                {item.label}
              </span>
            ))
          : [data[0], ...data.slice(1).slice(-1)].map((item, i) => (
              <span key={i}>{item.label}</span>
            ))}
      </div>
      {isStacked && <ChartLegend series={series} highlight={highlight} />}
      <ChartValues data={data} series={series} formatValue={formatValue} />
    </div>
  )
}

export { BarChart, type BarChartItem, type ChartSeries }
