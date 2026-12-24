"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  editAmount,
  formatAmount,
  parseAmount,
  toAmount,
} from "@/registry/carat/lib/amount"
import { Button } from "@/registry/carat/ui/button"
import { IconPlaceholder } from "@/components/icon-placeholder"

type AmountInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "size"
> & {
  /** Digits and a point, such as "1204.5". Empty when there is no amount. */
  value: string
  onValueChange: (value: string) => void
  /** How many decimals the token has. Gram has 9. */
  decimals?: number
  /** Shown after the number, and read with it. */
  symbol?: React.ReactNode
  /** The largest size of the number in px. Long amounts shrink to fit. */
  fontSize?: number
}

const minFontSize = 18

// The number, as wide as its text, so the symbol can follow it. The text sits
// in a hidden copy that sets the width, since field-sizing is too new for many
// phones. It is a label, so a press anywhere on it starts typing.
function AmountInput({
  className,
  value,
  onValueChange,
  decimals = 9,
  symbol,
  fontSize = 44,
  placeholder = "0",
  name,
  form,
  disabled,
  onPaste,
  ref,
  ...props
}: AmountInputProps) {
  const rootRef = React.useRef<HTMLLabelElement>(null)
  const rowRef = React.useRef<HTMLSpanElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const startRef = React.useRef(0)
  // What was typed, which may end in a point that the value leaves out.
  const [draft, setDraft] = React.useState({ text: value, caret: 0 })
  const text = toAmount(draft.text) === value ? draft.text : value
  const shown = formatAmount(text)

  React.useImperativeHandle(ref, () => inputRef.current!, [])

  // React moves the caret to the end when the text is not what was typed.
  React.useLayoutEffect(() => {
    const input = inputRef.current
    if (input && document.activeElement === input) {
      input.setSelectionRange(draft.caret, draft.caret)
    }
  }, [draft])

  // Where an edit begins is only known before it. React has no such event.
  React.useEffect(() => {
    const input = inputRef.current
    const remember = () => {
      startRef.current = input?.selectionStart ?? 0
    }
    input?.addEventListener("beforeinput", remember)
    return () => input?.removeEventListener("beforeinput", remember)
  }, [])

  React.useLayoutEffect(() => {
    const root = rootRef.current
    const row = rowRef.current
    if (!root || !row) return

    const fit = () => {
      row.style.fontSize = `${fontSize}px`
      const scale = Math.min(1, root.clientWidth / row.offsetWidth)
      row.style.fontSize = `${Math.max(minFontSize, Math.floor(fontSize * scale))}px`
    }
    fit()
    // Also runs when the font arrives, because it changes the width of the row.
    const observer = new ResizeObserver(fit)
    observer.observe(root)
    observer.observe(row)
    return () => observer.disconnect()
  }, [fontSize, shown, placeholder, symbol])

  function update(next: { text: string; caret: number }) {
    setDraft(next)
    const amount = toAmount(next.text)
    if (amount !== value) onValueChange(amount)
  }

  return (
    <label
      ref={rootRef}
      data-slot="amount-input"
      className={cn(
        "flex w-full min-w-0 cursor-text items-center justify-center overflow-hidden font-extrabold has-disabled:cursor-not-allowed has-disabled:opacity-40",
        className
      )}
      style={{ height: Math.round(fontSize * 1.19) }}
      onClick={(event) => {
        const input = inputRef.current
        if (!input || event.target === input) return
        input.setSelectionRange(shown.length, shown.length)
      }}
    >
      <span
        ref={rowRef}
        className="flex shrink-0 items-center leading-[1.19]"
        style={{ fontSize }}
      >
        <span dir="ltr" className="relative inline-block whitespace-pre">
          {/* The space keeps the caret inside. */}
          <span aria-hidden className="invisible pe-[3px] tabular-nums">
            {shown || placeholder}
          </span>
          <input
            ref={inputRef}
            data-slot="amount-input-control"
            type="text"
            inputMode={decimals > 0 ? "decimal" : "numeric"}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={placeholder}
            disabled={disabled}
            value={shown}
            className="absolute inset-0 w-full min-w-0 bg-transparent p-0 text-left tabular-nums caret-primary outline-hidden placeholder:text-muted-foreground placeholder:opacity-100 aria-invalid:text-[color:var(--danger,var(--destructive))]"
            onChange={(event) =>
              update(
                editAmount({
                  raw: event.target.value,
                  start: startRef.current,
                  caret:
                    event.target.selectionStart ?? event.target.value.length,
                  previous: shown,
                  inputType:
                    (event.nativeEvent as InputEvent).inputType ?? "insertText",
                  decimals,
                })
              )
            }
            onPaste={(event) => {
              onPaste?.(event)
              if (event.defaultPrevented) return
              event.preventDefault()
              const pasted = parseAmount(
                event.clipboardData.getData("text"),
                decimals
              )
              if (pasted === null) return
              const { selectionStart, selectionEnd } = event.currentTarget
              const start = selectionStart ?? shown.length
              update(
                editAmount({
                  raw:
                    shown.slice(0, start) +
                    pasted +
                    shown.slice(selectionEnd ?? start),
                  start,
                  caret: start + pasted.length,
                  previous: shown,
                  inputType: "insertFromPaste",
                  decimals,
                })
              )
            }}
            {...props}
          />
        </span>
        {symbol && (
          <span
            data-slot="amount-input-symbol"
            className="ms-[0.15em] text-[0.68em] text-muted-foreground"
          >
            {symbol}
          </span>
        )}
      </span>
      {/* Forms get the value itself, without the commas. */}
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={value}
          disabled={disabled}
        />
      )}
    </label>
  )
}

/** The amount a screen is about, with what belongs to it below. */
function AmountField({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="amount-field"
      className={cn(
        "flex w-full min-w-0 flex-col items-center gap-2",
        className
      )}
      {...props}
    />
  )
}

/** The same amount in the other currency. Press it to type in that one. */
function AmountToggle({
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      data-slot="amount-toggle"
      variant="secondary"
      size="xs"
      {...props}
    >
      {children}
      <IconPlaceholder
        hugeicons="ArrowDataTransferVerticalIcon"
        lucide="ArrowDownUpIcon"
        tabler="IconArrowsDownUp"
        phosphor="ArrowsDownUpIcon"
        remixicon="RiArrowUpDownLine"
        aria-hidden
      />
    </Button>
  )
}

/** Render it without children too: it keeps its line, so nothing moves. */
function AmountError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="amount-error"
      role="alert"
      className={cn(
        "min-h-4 text-center text-[13px]/4 font-medium text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

export { AmountError, AmountField, AmountInput, AmountToggle }
