"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Badge } from "@/registry/carat/ui/badge"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import { Spinner } from "@/registry/carat/ui/spinner"
import { IconPlaceholder } from "@/components/icon-placeholder"

type QuoteProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** What one of a token costs, such as "1 GRAM ≈ 0.4985 USDT". */
  rate: React.ReactNode
  /** Short words for a rate that is much worse than usual. Opens the costs. */
  warning?: React.ReactNode
  /** While a new rate is on its way. */
  loading?: boolean
  loadingLabel?: string
  /** False always shows the costs, where there is room for them. */
  collapsible?: boolean
}

/** The rate of a swap, with its costs folded below. Holds QuoteDetail. */
function Quote({
  className,
  rate,
  warning,
  loading = false,
  loadingLabel = "Loading the rate",
  collapsible = true,
  children,
  ...props
}: QuoteProps) {
  const id = React.useId()
  const hasWarning = warning != null && warning !== false
  // What someone chose for a usual rate does not count for a bad one, which
  // opens by itself.
  const [choice, setChoice] = React.useState({ usual: false, bad: true })
  const open = !collapsible || (hasWarning ? choice.bad : choice.usual)

  const line = (
    <>
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
        {loading ? (
          <Skeleton variant="text" className="w-40" />
        ) : (
          <bdi dir="ltr">{rate}</bdi>
        )}
        {hasWarning && !loading && (
          <Badge size="sm" variant="destructive">
            {warning}
          </Badge>
        )}
      </span>
      {loading && <Spinner aria-label={loadingLabel} className="size-4" />}
      {collapsible && (
        <IconPlaceholder
          hugeicons="ArrowDown01Icon"
          lucide="ChevronDownIcon"
          tabler="IconChevronDown"
          phosphor="CaretDownIcon"
          remixicon="RiArrowDownSLine"
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-[rotate] duration-250 ease-[cubic-bezier(0.25,1,0.5,1)] group-data-open/quote:rotate-180 motion-reduce:transition-none"
        />
      )}
    </>
  )
  const lineClasses =
    "flex min-h-12 w-full min-w-0 items-center gap-2 rounded-[var(--radius-card,24px)] px-4 py-3 text-start text-[15px]/5 font-semibold"

  return (
    <div
      data-slot="quote"
      data-surface="card"
      data-open={open || undefined}
      aria-busy={loading || undefined}
      className={cn(
        "group/quote flex w-full min-w-0 flex-col rounded-[var(--radius-card,24px)] bg-card text-card-foreground",
        className
      )}
      {...props}
    >
      {collapsible ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          className={cn(
            lineClasses,
            "cursor-pointer inset-ring-ring outline-hidden transition-colors duration-200 select-none hover:bg-accent/50 focus-visible:inset-ring-2 active:bg-accent active:duration-0"
          )}
          onClick={() =>
            setChoice({ ...choice, [hasWarning ? "bad" : "usual"]: !open })
          }
        >
          {line}
        </button>
      ) : (
        <div className={lineClasses}>{line}</div>
      )}
      <div
        id={id}
        inert={!open}
        className="grid grid-cols-1 grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.25,1,0.5,1)] group-data-open/quote:grid-rows-[1fr] group-data-open/quote:opacity-100 motion-reduce:transition-none"
      >
        <dl className="flex min-h-0 flex-col overflow-hidden text-[15px]/5 font-medium">
          {children}
          <div aria-hidden className="h-2 shrink-0" />
        </dl>
      </div>
    </div>
  )
}

/** One of the costs. */
function QuoteDetail({
  className,
  label,
  loading = false,
  destructive = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  label: React.ReactNode
  loading?: boolean
  /** For a cost that is much higher than usual. */
  destructive?: boolean
}) {
  return (
    <div
      data-slot="quote-detail"
      className={cn(
        "flex min-h-9 shrink-0 items-center justify-between gap-3 px-4 py-1.5",
        className
      )}
      {...props}
    >
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "min-w-0 text-end font-semibold tabular-nums",
          destructive && "text-[color:var(--danger,var(--destructive))]"
        )}
      >
        {loading ? (
          <Skeleton variant="text" className="w-16" />
        ) : (
          <bdi>{children}</bdi>
        )}
      </dd>
    </div>
  )
}

export { Quote, QuoteDetail }
