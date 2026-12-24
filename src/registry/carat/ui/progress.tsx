import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"

type ProgressProps = {
  /** How much is done. Null while nobody can tell. */
  value: number | null
  max?: number
}

const toPercent = ({ value, max = 100 }: ProgressProps) =>
  value === null ? null : Math.min(100, Math.max(0, (value / max) * 100))

const ariaProps = ({ value, max = 100 }: ProgressProps) => ({
  role: "progressbar",
  "aria-valuemin": 0,
  "aria-valuemax": max,
  "aria-valuenow": value === null ? undefined : value,
})

/** Name it with an aria-label. */
function Progress({
  className,
  value,
  max,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & ProgressProps) {
  const percent = toPercent({ value, max })

  return (
    <div
      data-slot="progress"
      {...ariaProps({ value, max })}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-secondary",
        className
      )}
      {...props}
    >
      <div
        data-slot="progress-bar"
        style={percent === null ? undefined : { width: `${percent}%` }}
        className={cn(
          "absolute inset-y-0 start-0 rounded-full bg-primary",
          percent === null
            ? "w-2/5 animate-[progress-move_1.4s_cubic-bezier(0.45,0,0.55,1)_infinite] motion-reduce:w-full motion-reduce:animate-pulse"
            : "transition-[width] duration-400 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none"
        )}
      />
    </div>
  )
}

const circleSizes = {
  default: { size: 48, stroke: 5, text: "text-xs/4 font-bold" },
  lg: { size: 120, stroke: 10, text: "text-2xl/7 font-bold" },
}

/** Shows the percentage in the middle, then a check when all is done. */
function ProgressCircle({
  className,
  value,
  max,
  size = "default",
  children,
  ...props
}: React.ComponentProps<"div"> &
  ProgressProps & {
    size?: keyof typeof circleSizes
  }) {
  const percent = toPercent({ value, max })
  const { size: box, stroke, text } = circleSizes[size]
  const circle = {
    cx: box / 2,
    cy: box / 2,
    r: (box - stroke) / 2,
    fill: "none",
    strokeWidth: stroke,
  }

  return (
    <div
      data-slot="progress-circle"
      {...ariaProps({ value, max })}
      style={{ width: box, height: box }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center tabular-nums",
        text,
        className
      )}
      {...props}
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${box} ${box}`}
        className={cn(
          "absolute inset-0 -rotate-90",
          percent === null && "animate-[spin_1s_linear_infinite]"
        )}
      >
        <circle {...circle} className="stroke-secondary" />
        <circle
          {...circle}
          pathLength={100}
          strokeLinecap="round"
          strokeDasharray="100 100"
          strokeDashoffset={100 - (percent ?? 25)}
          className={cn(
            "stroke-primary transition-[stroke-dashoffset] duration-400 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none",
            // A round end would still show as a dot.
            percent === 0 && "opacity-0"
          )}
        />
      </svg>
      {children ??
        (percent === 100 ? (
          <IconPlaceholder
            hugeicons="Tick02Icon"
            lucide="CheckIcon"
            tabler="IconCheck"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
            aria-hidden
            className={cn(
              "text-[color:var(--primary-tint-foreground,var(--primary))]",
              size === "lg" ? "size-12" : "size-5"
            )}
          />
        ) : (
          percent !== null && (
            <span aria-hidden className="relative">
              {Math.floor(percent)}%
            </span>
          )
        ))}
    </div>
  )
}

export { Progress, ProgressCircle }
