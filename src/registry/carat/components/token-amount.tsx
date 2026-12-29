"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { AmountInput } from "@/registry/carat/components/amount-input"
import { Button } from "@/registry/carat/ui/button"
import { FieldAction } from "@/registry/carat/ui/field"
import { inputFill } from "@/registry/carat/ui/input"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import { IconPlaceholder } from "@/components/icon-placeholder"

/** One side of a swap. */
function TokenAmount({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="token-amount"
      role="group"
      className={cn(
        "flex w-full min-w-0 flex-col gap-2 rounded-[var(--radius-card,24px)] p-4 text-foreground transition-shadow duration-150 ease-linear",
        "inset-ring-ring has-[[data-slot=amount-input-control]:focus]:inset-ring-2",
        "has-[[data-slot=amount-input-control][aria-invalid=true]]:inset-ring-[color:var(--danger,var(--destructive))] has-[[data-slot=amount-input-control][aria-invalid=true]:not(:focus)]:inset-ring",
        // The whole side is dimmed at once, not its parts on top of that.
        "has-[[data-slot=amount-input-control]:disabled]:opacity-40 has-[[data-slot=amount-input-control]:disabled]:[&_:is([data-slot=amount-input],button)]:opacity-100",
        inputFill,
        className
      )}
      {...props}
    />
  )
}

function TokenAmountHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="token-amount-header"
      className={cn(
        "flex items-start justify-between gap-2 text-[13px]/[18px] font-bold",
        className
      )}
      {...props}
    />
  )
}

function TokenAmountLabel({
  className,
  ...props
}: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="token-amount-label"
      className={cn("min-w-0 text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Fills in the whole balance, for example. */
function TokenAmountAction(props: React.ComponentProps<typeof FieldAction>) {
  return <FieldAction data-slot="token-amount-action" {...props} />
}

/** The number and the TokenPicker. */
function TokenAmountContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="token-amount-content"
      className={cn("flex min-h-10 min-w-0 items-center gap-3", className)}
      {...props}
    />
  )
}

function TokenAmountInput({
  className,
  loading = false,
  ...props
}: Omit<React.ComponentProps<typeof AmountInput>, "symbol" | "fontSize"> & {
  /** For the side that is being calculated. */
  loading?: boolean
}) {
  if (loading) {
    return (
      <span aria-busy className="flex-1 text-[30px]/9">
        <Skeleton variant="text" className="w-30" />
      </span>
    )
  }

  return (
    <AmountInput
      fontSize={30}
      className={cn(
        "flex-1 justify-start [&_[data-slot=amount-input-control]]:text-foreground",
        className
      )}
      {...props}
    />
  )
}

/** The value in the other currency. Put a TokenAmountError in its place. */
function TokenAmountNote({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="token-amount-note"
      className={cn(
        "min-h-4 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function TokenAmountError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="token-amount-error"
      role="alert"
      className={cn(
        "min-h-4 text-[13px]/4 font-medium text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

/** Put a small Avatar and the symbol inside. Works as a menu or dialog trigger. */
function TokenPicker({
  className,
  children,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="token-picker"
      className={cn(
        "relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full ps-1.5 pe-2.5 text-[15px]/5 font-bold whitespace-nowrap select-none",
        "bg-secondary in-[[data-surface=card],[data-slot=card],[data-slot=popover-content]]:bg-card",
        "transition-[scale] duration-150 ease-linear active:duration-100 motion-safe:active:scale-95",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:opacity-40 pointer-coarse:after:absolute pointer-coarse:after:-inset-0.5",
        className
      )}
      {...props}
    >
      {children}
      <IconPlaceholder
        hugeicons="ArrowDown01Icon"
        lucide="ChevronDownIcon"
        tabler="IconChevronDown"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        aria-hidden
        className="pointer-events-none size-4 shrink-0"
      />
    </button>
  )
}

// The button between the two sides is separated by a real cut in both of them,
// so it works on any surface.
function TokenSwap({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="token-swap"
      className={cn(
        // Equally high, so the button stays in the middle when a note wraps.
        "relative grid w-full min-w-0 auto-rows-fr grid-cols-1 gap-1",
        // A note above the button ends before it.
        "has-data-[slot=token-swap-button]:[&>[data-slot=token-amount]:first-child_:is([data-slot=token-amount-note],[data-slot=token-amount-error])]:max-w-[calc(50%-1.75rem)]",
        "has-data-[slot=token-swap-button]:[&>[data-slot=token-amount]]:mask-[radial-gradient(circle_at_50%_var(--cut-y),transparent_23.5px,black_24px)]",
        "[&>[data-slot=token-amount]]:[--cut-y:-2px] [&>[data-slot=token-amount]:first-child]:[--cut-y:calc(100%+2px)]",
        className
      )}
      {...props}
    />
  )
}

/** Switches the two sides, and turns by half each time. Needs an aria-label. */
function TokenSwapButton({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const [turns, setTurns] = React.useState(0)

  return (
    <Button
      type="button"
      data-slot="token-swap-button"
      variant="soft"
      size="icon-sm"
      className={cn(
        "absolute top-1/2 left-1/2 size-10 -translate-1/2 [&_svg]:size-5",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        setTurns(turns + 1)
      }}
      {...props}
    >
      <IconPlaceholder
        hugeicons="ArrowDataTransferVerticalIcon"
        lucide="ArrowDownUpIcon"
        tabler="IconArrowsDownUp"
        phosphor="ArrowsDownUpIcon"
        remixicon="RiArrowUpDownLine"
        aria-hidden
        className="transition-[rotate] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none"
        style={{ rotate: `${turns * 180}deg` }}
      />
    </Button>
  )
}

export {
  TokenAmount,
  TokenAmountAction,
  TokenAmountContent,
  TokenAmountError,
  TokenAmountHeader,
  TokenAmountInput,
  TokenAmountLabel,
  TokenAmountNote,
  TokenPicker,
  TokenSwap,
  TokenSwapButton,
}
