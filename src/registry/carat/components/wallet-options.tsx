"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { AppIcon } from "@/registry/carat/components/app-icon"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"
import { Spinner } from "@/registry/carat/ui/spinner"
import { IconPlaceholder } from "@/components/icon-placeholder"

/** The wallets someone can connect with. */
function WalletOptions({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"section"> & { label?: React.ReactNode }) {
  const id = React.useId()

  return (
    <section
      data-slot="wallet-options"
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
      <div className="relative flex min-w-0 flex-col rounded-[var(--radius-card,24px)] bg-card p-1.5 text-card-foreground">
        <RowHighlight />
        {children}
      </div>
    </section>
  )
}

/** A button, or a link to the wallet with asChild and your own content. */
function WalletOption({
  className,
  name,
  icon,
  note,
  opening = false,
  openingLabel = "Opening",
  asChild = false,
  disabled,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: Omit<React.ComponentProps<"button">, "name"> & {
  name: string
  /** The address of its picture. */
  icon?: string
  /** What happens next, such as "Opens the app". */
  note?: React.ReactNode
  opening?: boolean
  openingLabel?: string
  asChild?: boolean
}) {
  const [highlighted, setHighlighted] = React.useState(false)
  const Comp = asChild ? Slot.Root : "button"
  const inactive = disabled || opening

  return (
    <Comp
      {...(asChild
        ? inactive && { "aria-disabled": true, tabIndex: -1 }
        : { type: "button" as const, disabled: inactive })}
      data-slot="wallet-option"
      data-highlighted={highlighted && !inactive ? "" : undefined}
      aria-busy={opening || undefined}
      className={cn(
        "relative flex min-h-15 w-full min-w-0 cursor-pointer items-center gap-3 rounded-[var(--radius-row,18px)] px-2.5 py-2 text-start outline-offset-[-2px] outline-ring select-none focus-visible:outline-2 active:bg-accent",
        "disabled:pointer-events-none aria-disabled:pointer-events-none not-aria-busy:disabled:opacity-40 not-aria-busy:aria-disabled:opacity-40",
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
      {asChild ? (
        children
      ) : (
        <>
          <AppIcon name={name} src={icon} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span dir="auto" className="truncate text-left rtl:text-right text-base/5 font-semibold">
              {name}
            </span>
            {note && (
              <span className="text-[13px]/4 font-medium text-muted-foreground">
                {note}
              </span>
            )}
          </span>
          {opening ? (
            <Spinner
              aria-label={openingLabel}
              className="size-5 shrink-0 text-muted-foreground"
            />
          ) : (
            <IconPlaceholder
              hugeicons="ArrowRight01Icon"
              lucide="ChevronRightIcon"
              tabler="IconChevronRight"
              phosphor="CaretRightIcon"
              remixicon="RiArrowRightSLine"
              aria-hidden
              className="size-5 shrink-0 text-muted-foreground rtl:-scale-x-100"
            />
          )}
        </>
      )}
    </Comp>
  )
}

export { WalletOption, WalletOptions }
