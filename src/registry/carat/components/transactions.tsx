"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { AmountText } from "@/registry/carat/components/amount-text"
import { CopyButton } from "@/registry/carat/ui/copy-button"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import { Spinner } from "@/registry/carat/ui/spinner"
import { IconPlaceholder } from "@/components/icon-placeholder"

const panelClasses =
  "relative flex min-w-0 flex-col rounded-[var(--radius-card,24px)] bg-card p-1.5 text-card-foreground"
const rowClasses =
  "relative flex w-full min-w-0 items-start gap-3 rounded-[var(--radius-row,18px)] px-2.5 py-3 text-start"

function TransactionList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="transaction-list"
      className={cn("flex min-w-0 flex-col gap-5", className)}
      {...props}
    />
  )
}

/** The transactions of one day. */
function TransactionGroup({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"section"> & { label?: React.ReactNode }) {
  const id = React.useId()

  return (
    <section
      data-slot="transaction-group"
      aria-labelledby={label != null ? id : undefined}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {label != null && (
        <h3
          id={id}
          className="px-4 text-[13px]/[18px] font-bold text-muted-foreground"
        >
          {label}
        </h3>
      )}
      <div className={panelClasses}>
        <RowHighlight />
        {children}
      </div>
    </section>
  )
}

type TransactionType = "received" | "sent" | "swapped"
type TransactionStatus = "completed" | "pending" | "failed" | "suspicious"

type TransactionProps = Omit<React.ComponentProps<"button">, "type"> & {
  type: TransactionType
  /** Suspicious hides the comment, which is where the links to scams are. */
  status?: TransactionStatus
  /** Replaces the icon, but not while pending, failed or suspicious. */
  icon?: React.ReactNode
  /** For a link to the details. */
  asChild?: boolean
}

/** A button that opens the details. Say the type and status in the text too. */
function Transaction({
  className,
  type,
  status = "completed",
  icon,
  asChild = false,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: TransactionProps) {
  const [highlighted, setHighlighted] = React.useState(false)
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      {...(!asChild && { type: "button" as const })}
      data-slot="transaction"
      data-type={type}
      data-status={status}
      data-highlighted={highlighted ? "" : undefined}
      className={cn(
        rowClasses,
        "group/transaction cursor-pointer select-none active:bg-accent",
        "outline-offset-[-2px] outline-ring focus-visible:outline-2",
        className
      )}
      onPointerMove={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerMove?.(event)
        if (event.pointerType !== "touch") setHighlighted(true)
      }}
      onPointerLeave={(event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerLeave?.(event)
        setHighlighted(false)
      }}
      {...props}
    >
      <TransactionIcon type={type} status={status}>
        {icon}
      </TransactionIcon>
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

const iconColors = {
  completed:
    "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]",
  pending: "bg-secondary text-muted-foreground",
  failed:
    "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]",
  suspicious:
    "bg-[var(--warning-soft,var(--secondary))] text-[color:var(--warning,var(--secondary-foreground))]",
}

function TransactionIcon({
  type,
  status,
  children,
}: {
  type: TransactionType
  status: TransactionStatus
  children?: React.ReactNode
}) {
  return (
    <span
      data-slot="transaction-icon"
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-5",
        iconColors[status]
      )}
    >
      {status === "pending" ? (
        <Spinner role={undefined} aria-label={undefined} />
      ) : status === "failed" ? (
        <IconPlaceholder
          hugeicons="Cancel01Icon"
          lucide="XIcon"
          tabler="IconX"
          phosphor="XIcon"
          remixicon="RiCloseLine"
        />
      ) : status === "suspicious" ? (
        <IconPlaceholder
          hugeicons="Alert02Icon"
          lucide="TriangleAlertIcon"
          tabler="IconAlertTriangle"
          phosphor="WarningIcon"
          remixicon="RiAlertLine"
        />
      ) : children ? (
        children
      ) : type === "received" ? (
        <IconPlaceholder
          hugeicons="ArrowDown02Icon"
          lucide="ArrowDownIcon"
          tabler="IconArrowDown"
          phosphor="ArrowDownIcon"
          remixicon="RiArrowDownLine"
        />
      ) : type === "sent" ? (
        <IconPlaceholder
          hugeicons="ArrowUp02Icon"
          lucide="ArrowUpIcon"
          tabler="IconArrowUp"
          phosphor="ArrowUpIcon"
          remixicon="RiArrowUpLine"
        />
      ) : (
        <IconPlaceholder
          hugeicons="ArrowDataTransferVerticalIcon"
          lucide="ArrowDownUpIcon"
          tabler="IconArrowsDownUp"
          phosphor="ArrowsDownUpIcon"
          remixicon="RiArrowUpDownLine"
        />
      )}
    </span>
  )
}

// Keeps room for a whole short address, whose last letters matter, while the
// symbol can still move to a second line. Only then does it give way to a very
// long amount.
function TransactionContent({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="transaction-content"
      className={cn(
        "flex min-w-10 shrink grow basis-25 flex-col items-start gap-0.5",
        className
      )}
      {...props}
    />
  )
}

/** Who it was with: a name, or a short address. */
function TransactionTitle({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="transaction-title"
      dir="auto"
      className={cn(
        "block max-w-full truncate text-base/5 font-semibold",
        className
      )}
      {...props}
    />
  )
}

/** What happened and when. A Badge can go first. */
function TransactionDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="transaction-description"
      className={cn(
        "flex min-h-4 max-w-full flex-wrap items-center gap-x-1.5 text-[13px]/4 font-medium text-muted-foreground group-data-[status=failed]/transaction:text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

/** What the sender wrote. Hidden when the transaction is suspicious. */
function TransactionComment({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="transaction-comment"
      dir="auto"
      className={cn(
        "mt-1 max-w-full rounded-[12px] bg-foreground/8 px-3 py-1.5 text-[13px]/4 font-medium wrap-anywhere group-data-[status=suspicious]/transaction:hidden",
        className
      )}
      {...props}
    />
  )
}

/** Holds a TransactionAmount and a TransactionValue. */
function TransactionAmounts({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="transaction-amounts"
      className={cn(
        "flex shrink-999 flex-col items-end gap-0.5 text-end tabular-nums",
        className
      )}
      {...props}
    />
  )
}

// Never cut, since a part of a number is another number. Only the symbol can
// move to a second line. Green is for what has arrived, and nothing else.
function TransactionAmount({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="transaction-amount"
      dir="ltr"
      className={cn(
        "text-base/5 font-semibold rtl:text-left",
        "group-data-[status=completed]/transaction:group-not-data-[type=sent]/transaction:text-[color:var(--success,var(--foreground))]",
        "group-not-data-[status=completed]/transaction:text-muted-foreground group-data-[status=failed]/transaction:line-through",
        className
      )}
      {...props}
    />
  )
}

/** The value in another currency, or the other side of a swap. */
function TransactionValue({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="transaction-value"
      dir="auto"
      className={cn(
        "text-[13px]/4 font-medium text-muted-foreground rtl:text-left",
        className
      )}
      {...props}
    />
  )
}

/** Stands for the first transactions until they arrive. */
function TransactionListLoading({
  className,
  rows = 6,
  label = "Loading transactions",
  ...props
}: React.ComponentProps<"div"> & { rows?: number; label?: string }) {
  return (
    <div
      data-slot="transaction-list-loading"
      role="status"
      className={cn(panelClasses, className)}
      {...props}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} aria-hidden className={rowClasses}>
          <Skeleton className="size-9 rounded-full" />
          <TransactionContent>
            <TransactionTitle>
              <Skeleton
                variant="text"
                className={["w-24", "w-18", "w-28", "w-21"][row % 4]}
              />
            </TransactionTitle>
            <TransactionDescription>
              <Skeleton variant="text" className="w-18" />
            </TransactionDescription>
          </TransactionContent>
          <TransactionAmounts>
            <TransactionAmount>
              <Skeleton
                variant="text"
                className={["w-20", "w-24", "w-16"][row % 3]}
              />
            </TransactionAmount>
            <TransactionValue>
              <Skeleton variant="text" className="w-12" />
            </TransactionValue>
          </TransactionAmounts>
        </div>
      ))}
    </div>
  )
}

/** Says why there is nothing to see. A button can follow the text. */
function TransactionListMessage({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="transaction-list-message"
      role="status"
      className={cn(
        "flex flex-col items-center gap-1 px-6 py-14 text-center text-[15px]/5 font-medium text-balance text-muted-foreground [&>button]:mt-3",
        className
      )}
      {...props}
    />
  )
}

function TransactionListMessageTitle({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="transaction-list-message-title"
      className={cn("text-base/5 font-semibold text-foreground", className)}
      {...props}
    />
  )
}

/** The top of the details: the amount, its value and a Badge. */
function TransactionSummary({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="transaction-summary"
      className={cn(
        "@container flex w-full flex-col items-center gap-1 pt-1 pb-2 text-center text-[15px]/5 font-medium text-muted-foreground [&>[data-slot=badge]]:mt-2",
        className
      )}
      {...props}
    />
  )
}

function TransactionSummaryAmount({
  className,
  failed = false,
  ...props
}: React.ComponentProps<typeof AmountText> & {
  /** Crosses the amount out. */
  failed?: boolean
}) {
  return (
    <AmountText
      data-slot="transaction-summary-amount"
      className={cn(
        failed ? "text-muted-foreground *:line-through" : "text-foreground",
        className
      )}
      {...props}
    />
  )
}

/** Why it failed, and what helps. */
function TransactionReason({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="transaction-reason"
      className={cn(
        "rounded-[var(--radius-card,24px)] bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] px-4 py-3 text-[13px]/4 font-medium text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

function TransactionDetails({
  className,
  ...props
}: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="transaction-details"
      className={cn(
        "flex w-full flex-col rounded-[var(--radius-card,24px)] bg-card py-1.5 text-[15px]/5 font-medium text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

function TransactionDetail({
  className,
  label,
  copy,
  copyLabel = "Copy",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  label: React.ReactNode
  /** Adds a button that copies this, such as the whole transaction ID. */
  copy?: string
  copyLabel?: string
}) {
  return (
    <div
      data-slot="transaction-detail"
      className={cn(
        "flex min-h-11 items-center gap-3 px-4 py-1.5",
        copy && "pe-2",
        className
      )}
      {...props}
    >
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center justify-end gap-2 text-end">
        <bdi className="min-w-0 wrap-anywhere">{children}</bdi>
        {copy && (
          <CopyButton
            size="icon-sm"
            variant="ghost"
            aria-label={copyLabel}
            value={copy}
          />
        )}
      </dd>
    </div>
  )
}

export {
  Transaction,
  TransactionAmount,
  TransactionAmounts,
  TransactionComment,
  TransactionContent,
  TransactionDescription,
  TransactionDetail,
  TransactionDetails,
  TransactionGroup,
  TransactionList,
  TransactionListLoading,
  TransactionListMessage,
  TransactionListMessageTitle,
  TransactionReason,
  TransactionSummary,
  TransactionSummaryAmount,
  TransactionTitle,
  TransactionValue,
}
