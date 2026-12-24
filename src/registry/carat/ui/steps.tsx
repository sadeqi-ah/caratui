import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Spinner } from "@/registry/carat/ui/spinner"

/** How far a form of several pages is. One part for each page. */
function StepsBar({
  className,
  value,
  count,
  label,
  formatValue = (value, count) => `${value} of ${count}`,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** The step people are on, from 1. */
  value: number
  count: number
  /** The name of the step. */
  label?: string
  formatValue?: (value: number, count: number) => string
}) {
  const text = formatValue(value, count)

  return (
    <div
      data-slot="steps-bar"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={value}
      aria-valuetext={label ? `${text}, ${label}` : text}
      aria-label={label ?? text}
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {label && (
        <div className="flex justify-between gap-3 text-[13px]/[18px] font-semibold">
          <span className="min-w-0 truncate">{label}</span>
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {text}
          </span>
        </div>
      )}
      <div className="flex gap-1">
        {Array.from({ length: count }, (_, index) => (
          <span
            key={index}
            className="relative h-2 flex-1 overflow-hidden rounded-full bg-secondary"
          >
            <span
              className={cn(
                "absolute inset-0 origin-left rounded-full bg-primary transition-[scale] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none rtl:origin-right",
                index >= value && "scale-x-0"
              )}
            />
          </span>
        ))}
      </div>
    </div>
  )
}

/** The parts of something that takes a while, such as a transfer. */
function Steps({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="steps"
      className={cn(
        "flex w-full min-w-0 flex-col gap-5 [counter-reset:step]",
        className
      )}
      {...props}
    />
  )
}

type StepStatus = "done" | "current" | "working" | "upcoming" | "failed"

const markClasses: Record<StepStatus, string> = {
  done: "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]",
  current: "bg-primary text-primary-foreground",
  working: "bg-primary text-primary-foreground",
  upcoming: "bg-secondary text-muted-foreground",
  failed:
    "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]",
}

const statusLabels: Record<StepStatus, string | null> = {
  done: "Done",
  current: null,
  working: "In progress",
  upcoming: null,
  failed: "Failed",
}

/** Numbers itself. Use current while it waits for the person, not the app. */
function Step({
  className,
  status = "upcoming",
  statusLabel = statusLabels[status],
  children,
  ...props
}: React.ComponentProps<"li"> & {
  status?: StepStatus
  /** What a screen reader says after the step. */
  statusLabel?: string | null
}) {
  return (
    <li
      data-slot="step"
      data-status={status}
      aria-current={
        status === "current" || status === "working" ? "step" : undefined
      }
      className={cn(
        "group/step flex min-w-0 items-start gap-3 [counter-increment:step]",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        data-slot="step-mark"
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full text-[15px]/5 font-bold tabular-nums transition-colors duration-200 [&_svg]:size-4",
          (status === "current" || status === "upcoming") &&
            "before:content-[counter(step)]",
          markClasses[status]
        )}
      >
        {status === "working" && <Spinner role="presentation" />}
        {status === "done" && (
          <IconPlaceholder
            hugeicons="Tick02Icon"
            lucide="CheckIcon"
            tabler="IconCheck"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        )}
        {status === "failed" && (
          <IconPlaceholder
            hugeicons="Cancel01Icon"
            lucide="XIcon"
            tabler="IconX"
            phosphor="XIcon"
            remixicon="RiCloseLine"
          />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5">
        {children}
        {statusLabel && <span className="sr-only">{statusLabel}</span>}
      </div>
    </li>
  )
}

function StepTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="step-title"
      className={cn(
        "text-base/5 font-semibold transition-colors duration-200 group-data-[status=failed]/step:text-[color:var(--danger,var(--destructive))] group-data-[status=upcoming]/step:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function StepDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="step-description"
      className={cn(
        "text-[13px]/[18px] font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Step, StepDescription, StepTitle, Steps, StepsBar, type StepStatus }
