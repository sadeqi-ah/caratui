"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { inputFill } from "@/registry/carat/ui/input"
import { IconPlaceholder } from "@/components/icon-placeholder"

// Long enough to see the last dot fill before the app reacts to it.
const completeDelay = 150
// How long a wrong passcode stays before the dots empty.
const errorTime = 600

type PasscodeContextValue = {
  value: string
  length: number
  checking: boolean
  /** The digits on screen were checked and are wrong. */
  wrong: boolean
  /** Locked or busy, so no key does anything. */
  inactive: boolean
  enter: (digit: string) => void
  remove: () => void
}

const PasscodeContext = React.createContext<PasscodeContextValue | null>(null)

function usePasscode() {
  const context = React.useContext(PasscodeContext)
  if (!context) throw new Error("Passcode parts must be inside Passcode")
  return context
}

type PasscodeProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  /** The digits so far, such as "12". */
  value: string
  onValueChange: (value: string) => void
  /** Called once with all the digits, when the last dot has filled. */
  onComplete?: (value: string) => void
  length?: number
  /** Shows that the passcode is being checked, and turns the keys off. */
  checking?: boolean
  /** The last passcode was wrong. The dots shake, then empty by themselves. */
  invalid?: boolean
  /** Turns the keys off, after too many tries for example. */
  disabled?: boolean
  /** Takes digits from a physical keyboard at once, without a click first. */
  autoFocus?: boolean
}

function Passcode({
  className,
  value,
  onValueChange,
  onComplete,
  length = 4,
  checking = false,
  invalid = false,
  disabled = false,
  autoFocus = false,
  onKeyDown,
  ref,
  ...props
}: PasscodeProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [completed, setCompleted] = React.useState(false)
  const full = value.length >= length
  // The next try starts with an empty row. Until it is complete, `invalid`
  // still speaks of the last one.
  if (completed && !full) setCompleted(false)
  const wrong = invalid && full && completed && !checking
  const inactive = disabled || checking

  React.useImperativeHandle(ref, () => rootRef.current!, [])

  // Timers call the latest handlers without starting over on every render.
  const handlers = React.useRef({ onValueChange, onComplete })
  React.useEffect(() => {
    handlers.current = { onValueChange, onComplete }
  })

  React.useEffect(() => {
    if (!full) return
    const timer = setTimeout(() => {
      setCompleted(true)
      handlers.current.onComplete?.(value)
    }, completeDelay)
    return () => clearTimeout(timer)
  }, [full, value])

  React.useEffect(() => {
    if (!wrong) return
    const timer = setTimeout(
      () => handlers.current.onValueChange(""),
      errorTime
    )
    return () => clearTimeout(timer)
  }, [wrong])

  React.useEffect(() => {
    if (autoFocus) rootRef.current?.focus({ preventScroll: true })
  }, [autoFocus])

  // A key pressed while the wrong digits are still there starts the next try.
  const enter = (digit: string) => {
    if (inactive) return
    if (wrong) onValueChange(digit)
    else if (!full) onValueChange(value + digit)
  }
  const remove = () => {
    if (inactive || !value) return
    onValueChange(wrong ? "" : value.slice(0, -1))
  }

  return (
    <PasscodeContext.Provider
      value={{ value, length, checking, wrong, inactive, enter, remove }}
    >
      <div
        ref={rootRef}
        data-slot="passcode"
        role="group"
        tabIndex={-1}
        aria-busy={checking || undefined}
        className={cn(
          "mx-auto flex w-full max-w-[342px] flex-col items-center text-foreground outline-hidden select-none",
          className
        )}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (
            event.defaultPrevented ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey
          )
            return
          const digit = toDigit(event.key)
          if (digit !== null) {
            event.preventDefault()
            if (!event.repeat) enter(digit)
          } else if (event.key === "Backspace") {
            event.preventDefault()
            remove()
          }
        }}
        {...props}
      />
    </PasscodeContext.Provider>
  )
}

/** Also reads the digits of Persian and Arabic keyboards. */
function toDigit(key: string) {
  if (key.length !== 1) return null
  if (key >= "0" && key <= "9") return key
  const code = key.charCodeAt(0)
  if (code >= 0x6f0 && code <= 0x6f9) return String(code - 0x6f0)
  if (code >= 0x660 && code <= 0x669) return String(code - 0x660)
  return null
}

function PasscodeHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="passcode-header"
      className={cn(
        "mb-7 flex w-full flex-col gap-1 px-4 text-center text-balance",
        className
      )}
      {...props}
    />
  )
}

function PasscodeTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="passcode-title"
      className={cn("text-[17px]/5 font-bold", className)}
      {...props}
    />
  )
}

function PasscodeDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="passcode-description"
      className={cn(
        "text-[15px]/5 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

// Only the number of digits is ever in the page, never the digits.
function PasscodeDots({
  className,
  label = (count, length) => `${count} of ${length} digits`,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** Read out as digits are entered. */
  label?: (count: number, length: number) => string
}) {
  const { value, length, checking, wrong } = usePasscode()
  const dotsRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!wrong || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const shake = dotsRef.current!.animate(
      { translate: ["0", "-10px", "9px", "-7px", "5px", "-2px", "0"] },
      { duration: 420, easing: "ease-out" }
    )
    return () => shake.cancel()
  }, [wrong])

  return (
    <div data-slot="passcode-dots" dir="ltr" className={className} {...props}>
      <span role="status" className="sr-only">
        {label(Math.min(value.length, length), length)}
      </span>
      <div ref={dotsRef} aria-hidden className="flex gap-5">
        {Array.from({ length }, (_, index) => (
          <span
            key={index}
            data-filled={index < value.length || undefined}
            className="group/dot relative size-3.5 rounded-full bg-muted-foreground/32"
          >
            <span
              className={cn(
                "absolute inset-0 scale-0 rounded-full bg-primary transition-[scale,background-color] duration-150 ease-out motion-reduce:transition-none",
                "group-data-filled/dot:scale-100 group-data-filled/dot:duration-200 group-data-filled/dot:ease-[cubic-bezier(0.3,1.6,0.5,1)]",
                wrong && "bg-[var(--danger,var(--destructive))]",
                checking &&
                  "motion-safe:animate-[pulse_1s_ease-in-out_infinite]"
              )}
              style={
                checking ? { animationDelay: `${index * 120}ms` } : undefined
              }
            />
          </span>
        ))}
      </div>
    </div>
  )
}

/** Render it without children too: it keeps room for two lines, so nothing moves. */
function PasscodeMessage({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"p"> & { variant?: "default" | "error" }) {
  return (
    <p
      data-slot="passcode-message"
      data-variant={variant}
      aria-live={variant === "error" ? "assertive" : "polite"}
      className={cn(
        "mt-3.5 min-h-11 w-full text-center text-[15px]/5 font-medium text-balance text-muted-foreground",
        variant === "error" &&
          "text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

// Keys get smaller on short screens, so the keypad fits without scrolling. The
// shade over a key shows a press on any fill, and fades slower than it comes.
// Keys that are off stay focusable, or the keyboard would stop working for the
// next try.
const keyClasses = [
  "relative flex size-[clamp(3rem,11dvh,4.5rem)] touch-none items-center justify-center rounded-full",
  "transition-[scale,opacity] duration-200 ease-out motion-safe:active:scale-95 motion-safe:active:duration-75",
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:bg-foreground after:opacity-0 after:transition-opacity after:duration-300",
  "hover:after:opacity-4 active:after:opacity-10 active:after:duration-0",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "aria-disabled:pointer-events-none aria-disabled:opacity-40",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-7",
]

type KeyProps = Omit<React.ComponentProps<"button">, "disabled"> & {
  onPress: () => void
  inactive: boolean
}

// Reacts when the finger lands. Waiting for the click would lose digits when
// the next finger is down before the last one is up. A click without a pointer
// comes from the keyboard or a screen reader.
function Key({ className, onPress, inactive, ...props }: KeyProps) {
  const pressedRef = React.useRef(false)

  return (
    <button
      type="button"
      data-slot="passcode-key"
      aria-disabled={inactive || undefined}
      className={cn(keyClasses, className)}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        pressedRef.current = true
        onPress()
      }}
      onKeyDown={() => {
        pressedRef.current = false
      }}
      onClick={() => {
        if (!pressedRef.current) onPress()
        pressedRef.current = false
      }}
      {...props}
    />
  )
}

/** Its child, if any, goes in the free place beside the 0. */
function PasscodeKeypad({
  className,
  children,
  deleteLabel = "Delete",
  ...props
}: React.ComponentProps<"div"> & { deleteLabel?: string }) {
  const { value, inactive, enter, remove } = usePasscode()

  const digit = (digit: string) => (
    <Key
      key={digit}
      inactive={inactive}
      onPress={() => enter(digit)}
      className={cn("font-extrabold text-[30px]/none", inputFill)}
    >
      {digit}
    </Key>
  )

  // Keypads keep this order in right-to-left languages too.
  return (
    <div
      data-slot="passcode-keypad"
      role="group"
      aria-label="Keypad"
      dir="ltr"
      className={cn(
        "grid grid-cols-3 justify-items-center gap-x-7 gap-y-3.5",
        className
      )}
      {...props}
    >
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(digit)}
      <div className="flex">{children}</div>
      {digit("0")}
      <Key
        inactive={inactive || !value}
        onPress={remove}
        aria-label={deleteLabel}
      >
        <IconPlaceholder
          hugeicons="ArrowLeft02Icon"
          lucide="DeleteIcon"
          tabler="IconBackspace"
          phosphor="BackspaceIcon"
          remixicon="RiDeleteBack2Line"
          aria-hidden
        />
      </Key>
    </div>
  )
}

/** Goes inside PasscodeKeypad. Leave it out when the device has no such lock. */
function PasscodeBiometrics({
  className,
  children,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "disabled">) {
  const { inactive } = usePasscode()

  return (
    <button
      type="button"
      data-slot="passcode-biometrics"
      aria-label="Use Face ID"
      aria-disabled={inactive || undefined}
      className={cn(keyClasses, className)}
      onClick={(event) => {
        if (!inactive) onClick?.(event)
      }}
      {...props}
    >
      {children ?? (
        <IconPlaceholder
          hugeicons="FaceIdIcon"
          lucide="ScanFaceIcon"
          tabler="IconFaceId"
          phosphor="ScanSmileyIcon"
          remixicon="RiBodyScanLine"
          aria-hidden
        />
      )}
    </button>
  )
}

function PasscodeFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="passcode-footer"
      className={cn("mt-4 flex justify-center", className)}
      {...props}
    />
  )
}

export {
  Passcode,
  PasscodeBiometrics,
  PasscodeDescription,
  PasscodeDots,
  PasscodeFooter,
  PasscodeHeader,
  PasscodeKeypad,
  PasscodeMessage,
  PasscodeTitle,
}
