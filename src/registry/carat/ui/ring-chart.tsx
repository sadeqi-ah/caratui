import * as React from "react"

import { cn } from "@/lib/utils"

const [size, stroke] = [250, 21]
const radius = (size - stroke) / 2
// It is open at the bottom: 216 of 360 degrees.
const [start, end] = [0.9, 2.1].map((turn) => {
  const angle = turn * Math.PI
  return `${(size / 2 + radius * Math.cos(angle)).toFixed(2)} ${(size / 2 + radius * Math.sin(angle)).toFixed(2)}`
})
const arc = {
  d: `M${start}A${radius} ${radius} 0 1 1 ${end}`,
  fill: "none",
  strokeWidth: stroke,
  strokeLinecap: "round" as const,
}

/** How much of a limit or a goal is reached. */
function RingChart({
  className,
  label,
  value,
  max = 100,
  valueText,
  color,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** What is measured, for screen readers. */
  label: string
  value: number
  max?: number
  /** Says the number with its unit, such as "$680 of $1,000". */
  valueText?: string
  /** Any CSS color. The main color of the theme by default. */
  color?: string
}) {
  const percent =
    max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0

  return (
    <div
      data-slot="ring-chart"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(0, value))}
      aria-valuetext={valueText}
      style={
        {
          "--chart-color": color ?? "var(--chart-1,var(--primary))",
        } as React.CSSProperties
      }
      className={cn(
        "rtl:[--chart-side:-1] [&[dir=ltr]]:[--chart-side:1]",
        "relative w-full max-w-62.5",
        className
      )}
      {...props}
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${size} 172`}
        className="block w-full scale-x-(--chart-side,1)"
      >
        <path {...arc} className="stroke-(--chart-color) opacity-16" />
        {percent > 0 && (
          <path
            {...arc}
            pathLength={100}
            strokeDasharray="100 200"
            strokeDashoffset={100 - percent}
            className="animate-[chart-sweep_0.9s_cubic-bezier(0.22,1,0.36,1)] stroke-(--chart-color) transition-[stroke-dashoffset] duration-400 ease-out motion-reduce:animate-none motion-reduce:transition-none"
          />
        )}
      </svg>
      <div className="absolute inset-x-[16%] bottom-[8%] flex flex-col items-center text-center text-[15px]/5 font-medium text-muted-foreground">
        {children ?? (
          <>
            <span className="text-[44px]/13 font-extrabold text-foreground">
              {Math.floor(percent)}%
            </span>
            {valueText}
          </>
        )}
      </div>
    </div>
  )
}

export { RingChart }
