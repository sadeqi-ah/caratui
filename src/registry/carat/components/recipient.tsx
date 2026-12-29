"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/carat/ui/button"
import { inputFill } from "@/registry/carat/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"
import { Spinner } from "@/registry/carat/ui/spinner"
import { IconPlaceholder } from "@/components/icon-placeholder"

/**
 * An address or a name to send to. Once your app knows whose it is, show a
 * RecipientSelected in its place.
 */
function RecipientInput({
  className,
  value,
  onValueChange,
  checking = false,
  onScan,
  pasteLabel = "Paste",
  scanLabel = "Scan a QR code",
  clearLabel = "Clear",
  checkingLabel = "Looking for the wallet",
  ref,
  ...props
}: Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "value" | "defaultValue" | "onChange"
> & {
  value: string
  onValueChange: (value: string) => void
  /** While your app looks up the name. */
  checking?: boolean
  /** Adds a button. Open the scanner of Telegram or of the phone here. */
  onScan?: () => void
  /** Null leaves the button out. */
  pasteLabel?: string | null
  scanLabel?: string
  clearLabel?: string
  checkingLabel?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => inputRef.current!, [])

  // Without the permission, the person can still paste into the field.
  const paste = async () => {
    try {
      const text = (await navigator.clipboard.readText()).trim()
      if (text) return onValueChange(text)
    } catch {}
    inputRef.current?.focus()
  }

  return (
    <InputGroup
      data-slot="recipient-input"
      className={cn(
        "h-14 px-5 has-[>[data-align=inline-end]>button]:pe-3",
        className
      )}
    >
      <InputGroupInput
        ref={inputRef}
        type="text"
        className="text-ellipsis"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        value={value}
        // An address is copied with spaces around it now and then.
        onChange={(event) => onValueChange(event.target.value.trim())}
        {...props}
      />
      <InputGroupAddon align="inline-end" className="gap-1">
        {checking && (
          <Spinner aria-label={checkingLabel} className="mx-1.5 size-5" />
        )}
        {value === "" ? (
          <>
            {pasteLabel !== null && (
              <Button
                type="button"
                size="sm"
                variant="soft"
                disabled={props.disabled}
                onClick={paste}
              >
                {pasteLabel}
              </Button>
            )}
            {onScan && (
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label={scanLabel}
                className="[&_svg]:size-5"
                disabled={props.disabled}
                onClick={onScan}
              >
                <IconPlaceholder
                  hugeicons="QrCodeIcon"
                  lucide="QrCodeIcon"
                  tabler="IconQrcode"
                  phosphor="QrCodeIcon"
                  remixicon="RiQrCodeLine"
                  aria-hidden
                />
              </Button>
            )}
          </>
        ) : (
          <ClearButton
            label={clearLabel}
            disabled={props.disabled}
            onClick={() => {
              onValueChange("")
              inputRef.current?.focus()
            }}
          />
        )}
      </InputGroupAddon>
    </InputGroup>
  )
}

function ClearButton({
  label,
  ...props
}: { label: string } & Omit<React.ComponentProps<typeof Button>, "children">) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      aria-label={label}
      className="shrink-0 text-muted-foreground"
      {...props}
    >
      <IconPlaceholder
        hugeicons="Cancel01Icon"
        lucide="XIcon"
        tabler="IconX"
        phosphor="XIcon"
        remixicon="RiCloseLine"
        aria-hidden
      />
    </Button>
  )
}

/** Whose wallet it is. Holds an Avatar and a RecipientContent. */
function RecipientSelected({
  className,
  onClear,
  clearLabel = "Choose someone else",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  onClear?: () => void
  clearLabel?: string
}) {
  return (
    <div
      data-slot="recipient-selected"
      className={cn(
        "flex min-h-14 w-full min-w-0 items-center gap-3 rounded-[calc(var(--radius-card,24px)+4px)] ps-2.5 pe-3 text-foreground",
        inputFill,
        className
      )}
      {...props}
    >
      {children}
      {onClear && <ClearButton label={clearLabel} onClick={onClear} />}
    </div>
  )
}

/** Render it without children too: it keeps its line, so nothing moves. */
function RecipientError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="recipient-error"
      role="alert"
      className={cn(
        "min-h-4 px-5 text-[13px]/4 font-medium text-pretty text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

/** The people someone sent to before. */
function RecipientList({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"section"> & { label?: React.ReactNode }) {
  const id = React.useId()

  return (
    <section
      data-slot="recipient-list"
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

/** A button. Holds an Avatar, a RecipientContent and a RecipientTime. */
function Recipient({
  className,
  asChild = false,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const [highlighted, setHighlighted] = React.useState(false)
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      {...(!asChild && { type: "button" as const })}
      data-slot="recipient"
      data-highlighted={highlighted ? "" : undefined}
      className={cn(
        "relative flex min-h-15 w-full min-w-0 cursor-pointer items-center gap-3 rounded-[var(--radius-row,18px)] px-2.5 py-2 text-start outline-offset-[-2px] outline-ring select-none focus-visible:outline-2 active:bg-accent",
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
    />
  )
}

/** Keeps the name and the address together. */
function RecipientContent({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="recipient-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)}
      {...props}
    />
  )
}

function RecipientName({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="recipient-name"
      dir="auto"
      className={cn("block truncate text-left rtl:text-right text-base/5 font-semibold", className)}
      {...props}
    />
  )
}

/** A short one is fine here. Show the whole Address before anything is sent. */
function RecipientAddress({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="recipient-address"
      dir="ltr"
      translate="no"
      className={cn(
        "block truncate text-[13px]/4 font-medium text-muted-foreground rtl:text-right",
        className
      )}
      {...props}
    />
  )
}

/** When something was last sent there. */
function RecipientTime({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="recipient-time"
      className={cn(
        "shrink-0 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Recipient,
  RecipientAddress,
  RecipientContent,
  RecipientError,
  RecipientInput,
  RecipientList,
  RecipientName,
  RecipientSelected,
  RecipientTime,
}
