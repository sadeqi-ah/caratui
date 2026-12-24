"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  PrivateAmount,
  useAmountVisibility,
} from "@/registry/carat/components/amount-visibility"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import { IconPlaceholder } from "@/components/icon-placeholder"

/**
 * What everything in the wallet is worth. Inside an AmountVisibility, a press on
 * it brings hidden amounts back.
 */
function Balance({
  className,
  onClick,
  ...props
}: React.ComponentProps<"div">) {
  const { hidden, setHidden } = useAmountVisibility()

  return (
    <div
      data-slot="balance"
      data-hidden={hidden || undefined}
      className={cn(
        "@container/balance flex w-full min-w-0 flex-col items-center gap-1 text-center data-hidden:cursor-pointer",
        className
      )}
      // Only a larger target. The keyboard has the button in BalanceLabel.
      onClick={(event) => {
        onClick?.(event)
        if (hidden && !event.defaultPrevented) setHidden(false)
      }}
      {...props}
    />
  )
}

/** The name, which is also the button that hides and shows the amounts. */
function BalanceLabel({
  className,
  hideLabel = "Hide amounts",
  showLabel = "Show amounts",
  onClick,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  hideLabel?: string
  showLabel?: string
}) {
  const { hidden, setHidden } = useAmountVisibility()

  return (
    <button
      type="button"
      data-slot="balance-label"
      className={cn(
        "relative inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[15px]/5 font-semibold text-muted-foreground outline-ring transition-colors duration-150 select-none hover:text-foreground focus-visible:outline-2",
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        // The balance around it would bring them back at once.
        event.stopPropagation()
        if (!event.defaultPrevented) setHidden(!hidden)
      }}
      {...props}
    >
      <span className="min-w-0 truncate">{children}</span>
      {hidden ? (
        <IconPlaceholder
          hugeicons="ViewOffSlashIcon"
          lucide="EyeOffIcon"
          tabler="IconEyeOff"
          phosphor="EyeSlashIcon"
          remixicon="RiEyeOffLine"
          aria-hidden
          className="size-4 shrink-0"
        />
      ) : (
        <IconPlaceholder
          hugeicons="ViewIcon"
          lucide="EyeIcon"
          tabler="IconEye"
          phosphor="EyeIcon"
          remixicon="RiEyeLine"
          aria-hidden
          className="size-4 shrink-0"
        />
      )}
      <span className="sr-only">{hidden ? showLabel : hideLabel}</span>
    </button>
  )
}

/** Gets smaller instead of breaking, since half a number is another number. */
function BalanceAmount({
  className,
  style,
  value,
  ...props
}: Omit<React.ComponentProps<"p">, "children"> & {
  /** As people read it, such as "$1,284.50". Shows a placeholder until set. */
  value?: string
}) {
  const { hidden } = useAmountVisibility()
  const length = hidden ? 4 : (value?.length ?? 0)

  return (
    <p
      data-slot="balance-amount"
      aria-busy={value === undefined || undefined}
      className={cn("max-w-full leading-[1.2] font-extrabold", className)}
      // A digit is about 0.62em wide.
      style={{
        fontSize: `min(44px, ${(100 / Math.max(length * 0.62, 1)).toFixed(2)}cqw)`,
        ...style,
      }}
      {...props}
    >
      {value === undefined ? (
        <Skeleton variant="text" className="w-[4.5em]" />
      ) : (
        <PrivateAmount dir="ltr" className="whitespace-nowrap tabular-nums">
          {value}
        </PrivateAmount>
      )}
    </p>
  )
}

/** How much it went up or down. */
function BalanceChange({
  className,
  trend = "flat",
  hiddenLabel = "Tap to show",
  loading = false,
  children,
  ...props
}: React.ComponentProps<"p"> & {
  trend?: "up" | "down" | "flat"
  /** Takes its place while the amounts are hidden. */
  hiddenLabel?: string
  loading?: boolean
}) {
  const { hidden } = useAmountVisibility()

  return (
    <p
      data-slot="balance-change"
      data-trend={hidden || loading ? undefined : trend}
      className={cn(
        "max-w-full text-[15px]/5 font-semibold text-muted-foreground data-[trend=down]:text-[color:var(--danger,var(--destructive))] data-[trend=up]:text-[color:var(--success,var(--foreground))]",
        className
      )}
      {...props}
    >
      {loading ? (
        <Skeleton variant="text" className="w-32" />
      ) : hidden ? (
        <span aria-hidden>{hiddenLabel}</span>
      ) : (
        children
      )}
    </p>
  )
}

export { Balance, BalanceAmount, BalanceChange, BalanceLabel }
