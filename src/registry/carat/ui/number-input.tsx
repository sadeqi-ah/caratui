"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { latinDigits } from "@/registry/carat/lib/digits"
import { inputFill } from "@/registry/carat/ui/input"
import { TextSwap } from "@/registry/carat/ui/text-swap"

const countDecimals = (value: number) =>
  String(value).split(".")[1]?.length ?? 0

/** Null for what is not a number, such as an empty field or "-". */
function readNumber(text: string) {
  const plain = latinDigits(text)
    .replace(/[−–]/g, "-")
    .replace(/[٫,]/g, ".")
    .replace(/\s/g, "")
  return /^-?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : null
}

/** From the first digit to the last, with its sign. A unit may stand around it. */
const numberPart = /^(\P{Nd}*?)([-−]?\p{Nd}(?:.*\p{Nd})?)(\P{Nd}*)$/u

/** The number over the field, where only the digits that change move. */
function MovingNumber({ value, text }: { value: number | null; text: string }) {
  const [, before, number, after] = numberPart.exec(text) ?? ["", text]
  const digits = [...(number ?? "")].reverse()
  const [last, setLast] = React.useState({
    value,
    direction: 1 as 1 | -1,
    // A place that is empty now, so that its digit can still leave.
    places: digits.length,
  })
  if (value !== last.value || digits.length > last.places)
    setLast({
      value,
      direction: (value ?? 0) < (last.value ?? 0) ? -1 : 1,
      places: Math.max(last.places, digits.length),
    })

  return (
    <>
      {before}
      {number !== undefined && (
        // Digits go from left to right in every language.
        <span dir="ltr" className="flex flex-row-reverse">
          {Array.from({ length: last.places }, (_, place) => (
            <TextSwap key={place} direction={last.direction}>
              {digits[place] ?? ""}
            </TextSwap>
          ))}
        </span>
      )}
      {after}
    </>
  )
}

/**
 * A small number, such as how many guests there are. The buttons go on while
 * they are held. For money, use an AmountInput.
 */
function NumberInput({
  className,
  size = "default",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  formatValue = String,
  lessLabel = "Less",
  moreLabel = "More",
  name,
  disabled,
  readOnly,
  onBlur,
  onFocus,
  onKeyDown,
  ...props
}: Omit<
  React.ComponentProps<"input">,
  | "size"
  | "value"
  | "defaultValue"
  | "onChange"
  | "min"
  | "max"
  | "step"
  | "type"
> & {
  size?: "default" | "sm"
  /** Null while the field is empty. */
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  /** How the number is shown while nobody is typing in it. */
  formatValue?: (value: number) => string
  /** The names of the buttons, for screen readers. */
  lessLabel?: string
  moreLabel?: string
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = valueProp === undefined ? ownValue : valueProp
  // What is typed, which may not be a number yet.
  const [draft, setDraft] = React.useState<string | null>(null)

  // A held button calls this much later, when the value is another one.
  const valueRef = React.useRef(value)
  React.useLayoutEffect(() => {
    valueRef.current = value
  }, [value])

  const change = (next: number | null) => {
    if (next === valueRef.current) return
    valueRef.current = next
    setOwnValue(next)
    onValueChange?.(next)
  }

  const clamp = (next: number) => Math.min(max, Math.max(min, next))

  const add = (steps: number) => {
    if (disabled || readOnly) return
    setDraft(null)
    const from = valueRef.current
    // The first press on an empty field gives the number closest to zero.
    if (from === null) return change(clamp(0))
    const decimals = Math.max(countDecimals(step), countDecimals(from))
    change(clamp(Number((from + steps * step).toFixed(decimals))))
  }

  const isOff = disabled || readOnly
  const text = value === null ? "" : formatValue(value)
  const textSize =
    size === "sm" ? "text-[17px]/5 font-bold" : "text-[22px]/7 font-bold"

  return (
    <div
      data-slot="number-input"
      className={cn(
        "flex shrink-0 items-center rounded-[var(--radius-field,9999px)]",
        "inset-ring-ring transition-shadow duration-150 ease-linear has-[input:focus]:inset-ring-2",
        "has-[input[aria-invalid=true]]:inset-ring-[color:var(--danger,var(--destructive))] has-[input[aria-invalid=true]:not(:focus)]:inset-ring has-[input:disabled]:opacity-40",
        size === "sm" ? "h-8 w-26 px-1" : "h-12 w-42 px-1.5",
        inputFill,
        className
      )}
    >
      <StepButton
        size={size}
        onPress={add}
        steps={-1}
        label={lessLabel}
        off={isOff || (value !== null && value <= min)}
      />
      <div className="relative h-full min-w-0 flex-1">
        <input
          role="spinbutton"
          type="text"
          inputMode={
            min < 0 ? "text" : Number.isInteger(step) ? "numeric" : "decimal"
          }
          autoComplete="off"
          data-slot="number-input-control"
          disabled={disabled}
          readOnly={readOnly}
          aria-valuenow={value ?? undefined}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          aria-valuetext={text || undefined}
          value={draft ?? text}
          onChange={(event) => {
            const text = event.target.value
            setDraft(text)
            const next = readNumber(text)
            if (text.trim() === "") change(null)
            // Out of reach may still be on the way to a number that is not.
            else if (next !== null && next === clamp(next)) change(next)
          }}
          onFocus={(event) => {
            onFocus?.(event)
            event.currentTarget.select()
          }}
          onBlur={(event) => {
            onBlur?.(event)
            const next = draft === null ? null : readNumber(draft)
            if (next !== null) change(clamp(next))
            setDraft(null)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            const steps = {
              ArrowUp: 1,
              ArrowDown: -1,
              PageUp: 10,
              PageDown: -10,
            }[event.key]
            if (event.defaultPrevented || !steps) return
            event.preventDefault()
            add(steps)
          }}
          className={cn(
            "size-full min-w-0 bg-transparent text-center text-foreground tabular-nums caret-primary outline-hidden placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed",
            textSize,
            // The moving number is in its place, until someone types.
            draft === null &&
              "text-transparent selection:text-transparent forced-colors:text-[FieldText]"
          )}
          {...props}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden whitespace-pre text-foreground tabular-nums forced-colors:hidden",
            textSize,
            draft !== null && "invisible"
          )}
        >
          <MovingNumber value={value} text={text} />
        </span>
      </div>
      <StepButton
        size={size}
        onPress={add}
        steps={1}
        label={moreLabel}
        off={isOff || (value !== null && value >= max)}
      />
      {name && (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          disabled={disabled}
        />
      )}
    </div>
  )
}

function StepButton({
  steps,
  label,
  size,
  off = false,
  onPress,
}: {
  steps: 1 | -1
  label: string
  size: "default" | "sm"
  off?: boolean
  onPress: (steps: number) => void
}) {
  const timer = React.useRef(0)
  const wasHeld = React.useRef(false)
  const press = React.useRef(onPress)
  React.useLayoutEffect(() => {
    press.current = onPress
  })

  const stop = () => window.clearTimeout(timer.current)
  React.useEffect(() => stop, [])
  // At the last number there is nothing to go on to.
  React.useEffect(() => {
    if (off) stop()
  }, [off])

  const Icon = steps > 0 ? Plus : Minus

  return (
    <button
      type="button"
      // The arrow keys do the same in the field.
      tabIndex={-1}
      aria-label={label}
      disabled={off}
      onPointerDown={(event) => {
        wasHeld.current = false
        if (event.button !== 0) return
        const repeat = () => {
          wasHeld.current = true
          press.current(steps)
          timer.current = window.setTimeout(repeat, 70)
        }
        stop()
        timer.current = window.setTimeout(repeat, 400)
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => {
        if (!wasHeld.current) onPress(steps)
        wasHeld.current = false
      }}
      className={cn(
        "relative flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-card text-card-foreground transition-[scale,background-color] duration-150 ease-out select-none hover:bg-card/70 motion-safe:active:scale-90 disabled:pointer-events-none disabled:opacity-40",
        "[-webkit-touch-callout:none] pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5",
        size === "sm" ? "size-6 [&_svg]:size-3.5" : "size-9 [&_svg]:size-4.5"
      )}
    >
      <Icon />
    </button>
  )
}

const Plus = () => (
  <IconPlaceholder
    hugeicons="PlusSignIcon"
    lucide="PlusIcon"
    tabler="IconPlus"
    phosphor="PlusIcon"
    remixicon="RiAddLine"
    aria-hidden
  />
)

const Minus = () => (
  <IconPlaceholder
    hugeicons="MinusSignIcon"
    lucide="MinusIcon"
    tabler="IconMinus"
    phosphor="MinusIcon"
    remixicon="RiSubtractLine"
    aria-hidden
  />
)

export { NumberInput }
