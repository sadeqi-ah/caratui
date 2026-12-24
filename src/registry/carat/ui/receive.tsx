"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { formatAmount } from "@/registry/carat/lib/amount"
import { CopyButton } from "@/registry/carat/ui/copy-button"
import { inputFill } from "@/registry/carat/ui/input"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import { IconPlaceholder } from "@/components/icon-placeholder"

/** A column for a QRCode and what belongs to it. */
function Receive({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="receive"
      className={cn(
        "mx-auto flex w-full max-w-[342px] flex-col items-center gap-4 text-foreground",
        className
      )}
      {...props}
    />
  )
}

/** The amount that was asked for, and buttons to change it. */
function ReceiveAmount({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="receive-amount"
      className={cn(
        "@container flex w-full flex-wrap items-baseline justify-center gap-2",
        className
      )}
      {...props}
    />
  )
}

/**
 * The number gets smaller instead of breaking, since half of a number on one
 * line reads as another amount. Only the symbol may move to the next line.
 */
function ReceiveAmountValue({
  className,
  style,
  value,
  symbol,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  /** Digits and a point, such as "1204.5". */
  value: string
  symbol: React.ReactNode
}) {
  const number = formatAmount(value)

  return (
    <span
      data-slot="receive-amount-value"
      className={cn(
        "flex max-w-full flex-wrap justify-center gap-x-[0.25em] text-center leading-[1.27] font-extrabold",
        className
      )}
      // A digit is about 0.62em wide.
      style={{
        fontSize: `min(30px, ${(100 / (number.length * 0.62)).toFixed(2)}cqw)`,
        ...style,
      }}
      {...props}
    >
      <bdi className="whitespace-nowrap">{number}</bdi>
      <bdi>{symbol}</bdi>
    </span>
  )
}

/** The value in another currency. */
function ReceiveAmountNote({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="receive-amount-note"
      className={cn(
        "text-[15px]/5 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function ReceiveAmountActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="receive-amount-actions"
      className={cn("flex w-full justify-center gap-2", className)}
      {...props}
    />
  )
}

/**
 * The whole address in groups of four, for comparing it. It is never shortened,
 * since a fake one can share its first and last letters.
 */
function Address({
  className,
  address,
  label = "Your address",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** Shows a placeholder until it is set. */
  address?: string
  label?: React.ReactNode
}) {
  const groups = address?.match(/.{1,4}/g) ?? Array.from({ length: 12 })

  return (
    <div
      data-slot="address"
      aria-busy={!address || undefined}
      className={cn(
        "flex w-full flex-col gap-2 rounded-[24px] p-4",
        inputFill,
        className
      )}
      {...props}
    >
      <span className="text-[13px]/4 font-medium text-muted-foreground">
        {label}
      </span>
      {address && <span className="sr-only select-none">{address}</span>}
      <span
        aria-hidden
        dir="ltr"
        translate="no"
        className="grid grid-cols-4 gap-y-1 text-[15px]/5 font-semibold"
        // The groups would be copied with breaks between them, and a part of an
        // address is of no use.
        onCopy={(event) => {
          if (!address) return
          event.clipboardData.setData("text/plain", address)
          event.preventDefault()
        }}
      >
        {groups.map((group, index) => (
          <span key={index}>
            {address ? (
              (group as string)
            ) : (
              <Skeleton variant="text" className="w-10" />
            )}
          </span>
        ))}
      </span>
    </div>
  )
}

/** Something else the sender has to enter, such as a comment. */
function CopyField({
  className,
  label,
  value,
  copyLabel = "Copy",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  value: string
  copyLabel?: string
}) {
  return (
    <div
      data-slot="copy-field"
      className={cn(
        "flex w-full items-center gap-3 rounded-[24px] px-4 py-3.5",
        inputFill,
        className
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[13px]/4 font-medium text-muted-foreground">
          {label}
        </span>
        <bdi className="text-base/5 font-semibold wrap-anywhere">{value}</bdi>
      </span>
      <CopyButton
        size="icon-sm"
        variant="secondary"
        aria-label={copyLabel}
        value={value}
      />
    </div>
  )
}

/** What the sender has to know, so nothing is lost. */
function ReceiveNote({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="receive-note"
      className={cn(
        "flex w-full gap-2 px-4 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    >
      <IconPlaceholder
        hugeicons="Alert02Icon"
        lucide="TriangleAlertIcon"
        tabler="IconAlertTriangle"
        phosphor="WarningIcon"
        remixicon="RiAlertLine"
        aria-hidden
        className="size-4 shrink-0 text-[color:var(--warning,var(--foreground))]"
      />
      <span className="min-w-0">{children}</span>
    </div>
  )
}

/** Its buttons share the row equally. */
function ReceiveActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="receive-actions"
      className={cn(
        "flex w-full items-center gap-2 [&>:is(button,a)]:w-full [&>:is(button,a)]:min-w-0 [&>:is(button,a)]:shrink [&>:is(button,a)]:px-3",
        className
      )}
      {...props}
    />
  )
}

export {
  Address,
  CopyField,
  Receive,
  ReceiveActions,
  ReceiveAmount,
  ReceiveAmountActions,
  ReceiveAmountNote,
  ReceiveAmountValue,
  ReceiveNote,
}
