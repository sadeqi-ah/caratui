import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Spinner } from "@/registry/carat/ui/spinner"

/**
 * What happened, and what comes next. For the numbered parts of a form, use
 * Steps.
 */
function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="timeline"
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  )
}

type TimelineStatus = "done" | "current" | "upcoming" | "failed"

const markClasses: Record<TimelineStatus, string> = {
  done: "bg-primary text-primary-foreground",
  current:
    "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]",
  upcoming: "bg-secondary text-muted-foreground",
  failed:
    "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]",
}

const statusLabels: Record<TimelineStatus, string | null> = {
  done: null,
  current: "In progress",
  upcoming: "Not yet",
  failed: "Failed",
}

function TimelineItem({
  className,
  status = "done",
  statusLabel = statusLabels[status],
  icon,
  children,
  ...props
}: React.ComponentProps<"li"> & {
  status?: TimelineStatus
  /** What a screen reader says after it. */
  statusLabel?: string | null
  /** In place of the mark of its status. */
  icon?: React.ReactNode
}) {
  return (
    <li
      data-slot="timeline-item"
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
      className={cn(
        "group/timeline-item flex min-w-0 gap-3 not-last:pb-1",
        className
      )}
      {...props}
    >
      <span aria-hidden className="flex shrink-0 flex-col items-center gap-1">
        <span
          data-slot="timeline-mark"
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-200 [&_svg]:size-4",
            markClasses[status]
          )}
        >
          {icon ??
            (status === "current" ? (
              <Spinner role="presentation" />
            ) : status === "done" ? (
              <IconPlaceholder
                hugeicons="Tick02Icon"
                lucide="CheckIcon"
                tabler="IconCheck"
                phosphor="CheckIcon"
                remixicon="RiCheckLine"
              />
            ) : status === "failed" ? (
              <IconPlaceholder
                hugeicons="Cancel01Icon"
                lucide="XIcon"
                tabler="IconX"
                phosphor="XIcon"
                remixicon="RiCloseLine"
              />
            ) : (
              <span className="size-2 rounded-full bg-current" />
            ))}
        </span>
        <span
          className={cn(
            "w-0.5 flex-1 rounded-full transition-colors duration-200 group-last/timeline-item:hidden",
            status === "done" ? "bg-primary" : "bg-border"
          )}
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1 pb-5 group-last/timeline-item:pb-0">
        {children}
        {statusLabel && <span className="sr-only">{statusLabel}</span>}
      </div>
    </li>
  )
}

function TimelineTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-title"
      className={cn(
        "text-base/5 font-semibold group-data-[status=failed]/timeline-item:text-[color:var(--danger,var(--destructive))] group-data-[status=upcoming]/timeline-item:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function TimelineDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-description"
      className={cn(
        "text-[13px]/[18px] font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Timeline,
  TimelineDescription,
  TimelineItem,
  TimelineTitle,
  type TimelineStatus,
}
