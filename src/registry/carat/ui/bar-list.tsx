import * as React from "react"

import { cn } from "@/lib/utils"

type BarListItem = {
  label: string
  value: number
}

/** Names with a number each, to see at once which one is the largest. */
function BarList({
  className,
  data,
  formatValue = String,
  color,
  ...props
}: Omit<React.ComponentProps<"ol">, "children"> & {
  /** From the largest to the smallest reads best. */
  data: BarListItem[]
  formatValue?: (value: number) => string
  /** Any CSS color. The main color of the theme by default. */
  color?: string
}) {
  const top = Math.max(0, ...data.map((item) => item.value))

  return (
    <ol
      data-slot="bar-list"
      style={
        {
          "--chart-color": color ?? "var(--chart-1,var(--primary))",
        } as React.CSSProperties
      }
      className={cn("flex w-full min-w-0 flex-col gap-2.5", className)}
      {...props}
    >
      {data.map((item, i) => (
        <li
          key={i}
          className="relative flex min-h-11 items-center justify-between gap-4 px-3.5 py-2 text-[15px]/5 font-medium"
        >
          <span
            aria-hidden
            data-slot="bar-list-bar"
            style={{
              width: top > 0 ? `${Math.max(0, item.value / top) * 100}%` : 0,
              animationDelay: `${Math.min(i * 50, 400)}ms`,
            }}
            className="absolute inset-y-0 start-0 origin-left animate-[chart-stretch_0.6s_cubic-bezier(0.22,1,0.36,1)_backwards] rounded-[calc(var(--radius-row,18px)-4px)] bg-(--chart-color)/20 transition-[width] duration-300 ease-out motion-reduce:animate-none motion-reduce:transition-none rtl:origin-right"
          />
          <span className="relative min-w-0 truncate">{item.label}</span>
          <span className="relative font-bold tabular-nums">
            {formatValue(item.value)}
          </span>
        </li>
      ))}
    </ol>
  )
}

export { BarList, type BarListItem }
