"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/carat/ui/collapsible"
import { inputFill, onFieldColors } from "@/registry/carat/ui/input"
import { Spinner } from "@/registry/carat/ui/spinner"

type ToolCallStatus = "running" | "done" | "failed" | "waiting"

const statusLabels: Record<ToolCallStatus, string> = {
  running: "Running",
  done: "Done",
  failed: "Failed",
  waiting: "Waiting for you",
}

/**
 * Something the assistant did outside the chat. With children it opens, to show
 * what went in and what came back.
 */
function ToolCall({
  className,
  name,
  detail,
  icon,
  status = "done",
  statusLabel = statusLabels[status],
  onRetry,
  retryLabel = "Try again",
  children,
  ...props
}: Omit<React.ComponentProps<typeof Collapsible>, "asChild"> & {
  /** In plain words, such as "Search payments". */
  name: React.ReactNode
  /** What it is doing, what it found, or what went wrong. */
  detail?: React.ReactNode
  icon: React.ReactNode
  status?: ToolCallStatus
  /** What a screen reader says after the name. */
  statusLabel?: string
  /** Shows a button after it failed. */
  onRetry?: () => void
  retryLabel?: string
}) {
  const hasFailed = status === "failed"
  const rowClasses =
    "flex min-w-0 flex-1 items-center gap-3 rounded-[calc(var(--radius-card,24px)-4px)] px-3 py-2.5 text-start"
  const row = (
    <>
      <span
        aria-hidden
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-[18px]",
          hasFailed
            ? "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]"
            : "bg-secondary text-foreground"
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className="truncate text-[15px]/5 font-bold">{name}</span>
        <span className="sr-only">{statusLabel}</span>
        {detail && (
          <span
            className={cn(
              "text-[13px]/[18px] font-medium",
              hasFailed
                ? "text-[color:var(--danger,var(--destructive))]"
                : "text-muted-foreground"
            )}
          >
            {detail}
          </span>
        )}
      </span>
      {status === "running" ? (
        <Spinner
          role="presentation"
          aria-label={undefined}
          aria-hidden
          className="size-[18px] shrink-0 text-[color:var(--link,var(--primary))]"
        />
      ) : status === "done" ? (
        <IconPlaceholder
          hugeicons="Tick02Icon"
          lucide="CheckIcon"
          tabler="IconCheck"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
          aria-hidden
          className="size-[18px] shrink-0 text-[color:var(--success,var(--primary))]"
        />
      ) : status === "waiting" ? (
        <IconPlaceholder
          hugeicons="SquareLock02Icon"
          lucide="LockIcon"
          tabler="IconLock"
          phosphor="LockIcon"
          remixicon="RiLockLine"
          aria-hidden
          className="size-[18px] shrink-0 text-muted-foreground"
        />
      ) : null}
    </>
  )

  return (
    <Collapsible
      data-slot="tool-call"
      data-status={status}
      className={cn(
        "items-stretch rounded-[calc(var(--radius-card,24px)-4px)] text-foreground",
        inputFill,
        onFieldColors,
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center">
        {children ? (
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className={cn(
                rowClasses,
                "group/tool-call cursor-pointer -outline-offset-2 outline-ring focus-visible:outline-2"
              )}
            >
              {row}
              <IconPlaceholder
                hugeicons="ArrowDown01Icon"
                lucide="ChevronDownIcon"
                tabler="IconChevronDown"
                phosphor="CaretDownIcon"
                remixicon="RiArrowDownSLine"
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-[rotate] duration-250 ease-[cubic-bezier(0.25,1,0.5,1)] group-data-[state=open]/tool-call:rotate-180 motion-reduce:transition-none"
              />
            </button>
          </CollapsibleTrigger>
        ) : (
          <div className={rowClasses}>{row}</div>
        )}
        {hasFailed && onRetry && (
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={retryLabel}
            title={retryLabel}
            onClick={onRetry}
            className="me-2 hover:bg-secondary [&_svg:not([class*='size-'])]:size-[18px]"
          >
            <IconPlaceholder
              hugeicons="RefreshIcon"
              lucide="RotateCwIcon"
              tabler="IconRefresh"
              phosphor="ArrowClockwiseIcon"
              remixicon="RiRefreshLine"
              aria-hidden
            />
          </Button>
        )}
      </div>
      {children && (
        <CollapsibleContent className="flex flex-col gap-3 px-4 pt-1 pb-4">
          {children}
        </CollapsibleContent>
      )}
    </Collapsible>
  )
}

/** What went in or came back, with a small title. */
function ToolCallData({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div
      data-slot="tool-call-data"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      {...props}
    >
      <span className="text-xs/4 font-semibold text-muted-foreground">
        {label}
      </span>
      <pre
        // Code reads from left to right in every language.
        dir="ltr"
        className="max-h-60 overflow-auto rounded-xl bg-secondary px-3 py-2.5 text-left font-mono text-[13px]/5.5 whitespace-pre-wrap wrap-anywhere"
      >
        {children}
      </pre>
    </div>
  )
}

export { ToolCall, ToolCallData, type ToolCallStatus }
