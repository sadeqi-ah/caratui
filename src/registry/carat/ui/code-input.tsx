"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { latinDigits } from "@/registry/carat/lib/digits"
import { inputFill } from "@/registry/carat/ui/input"

/**
 * For a code from a message or an app. The boxes are only a picture: one real
 * field lies over them, so pasting and filling in from a message work. The
 * code goes from left to right in every language.
 */
function CodeInput({
  className,
  length = 6,
  split = length === 6 ? 3 : 0,
  letters = false,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onComplete,
  formatCharacter = (character) => character,
  onFocus,
  onBlur,
  onKeyDown,
  onPaste,
  ...props
}: Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "type" | "maxLength"
> & {
  length?: number
  /** A dash after this many. Zero for none. */
  split?: number
  /** Takes letters too. They become capitals. */
  letters?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called with the whole code, so nobody has to press a button. */
  onComplete?: (value: string) => void
  /** How a character is shown, such as in Persian digits. */
  formatCharacter?: (character: string) => string
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = valueProp ?? ownValue
  const inputRef = React.useRef<HTMLInputElement>(null)
  // Null without focus.
  const [selection, setSelection] = React.useState<[number, number] | null>(
    null
  )

  const clean = (text: string) =>
    letters
      ? latinDigits(text)
          .replace(/[^\da-z]/gi, "")
          .toUpperCase()
      : latinDigits(text).replace(/\D/g, "")

  /** Picks the character there, so typing replaces it. After the last one, none. */
  const goTo = (index: number, text = value) => {
    const start = Math.min(Math.max(0, index), text.length)
    setSelection([start, Math.min(start + 1, text.length)])
  }

  const change = (text: string, caret: number) => {
    const next = text.slice(0, length)
    goTo(caret, next)
    if (next === value) return
    setOwnValue(next)
    onValueChange?.(next)
    if (next.length === length) onComplete?.(next)
  }

  React.useLayoutEffect(() => {
    if (!selection) return
    const input = inputRef.current
    if (input && document.activeElement === input)
      input.setSelectionRange(selection[0], selection[1])
  }, [selection, value])

  // Your app may have emptied it, such as after a wrong code.
  const activeStart = selection && Math.min(selection[0], value.length)

  const boxes = Array.from({ length }, (_, i) => {
    const isActive =
      selection !== null &&
      activeStart !== null &&
      (i === activeStart ||
        (i > activeStart && i < Math.min(selection[1], value.length)))
    return (
      <React.Fragment key={i}>
        {split > 0 && i > 0 && i % split === 0 && (
          <span className="h-0.75 w-4 shrink rounded-full bg-border" />
        )}
        <span
          data-slot="code-input-box"
          data-active={isActive || undefined}
          className={cn(
            "flex h-14 w-12 min-w-0 items-center justify-center rounded-[min(var(--radius-field,16px),16px)] text-[26px]/8 font-extrabold tabular-nums",
            "inset-ring-ring transition-shadow duration-150 ease-linear data-active:inset-ring-2",
            "group-has-[[aria-invalid=true]]/code:inset-ring-[color:var(--danger,var(--destructive))] group-has-[[aria-invalid=true]]/code:not-data-active:inset-ring",
            inputFill
          )}
        >
          {value[i] !== undefined
            ? formatCharacter(value[i])
            : isActive && (
                <span className="h-6 w-0.5 animate-[code-caret_1.1s_step-end_infinite] rounded-full bg-primary motion-reduce:animate-none" />
              )}
        </span>
      </React.Fragment>
    )
  })

  return (
    <div
      dir="ltr"
      data-slot="code-input"
      className={cn(
        "group/code relative w-fit max-w-full has-[input:disabled]:opacity-40",
        className
      )}
    >
      <div aria-hidden className="flex items-center gap-2">
        {boxes}
      </div>
      <input
        ref={inputRef}
        type="text"
        inputMode={letters ? "text" : "numeric"}
        autoComplete="one-time-code"
        autoCapitalize={letters ? "characters" : "none"}
        autoCorrect="off"
        spellCheck={false}
        // 16px text keeps iOS from zooming in on focus.
        className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent opacity-0 outline-hidden selection:bg-transparent disabled:cursor-not-allowed"
        {...props}
        value={value}
        onChange={(event) => {
          const { value: text, selectionStart } = event.target
          change(
            clean(text),
            clean(text.slice(0, selectionStart ?? text.length)).length
          )
        }}
        onPaste={(event) => {
          onPaste?.(event)
          const text = clean(event.clipboardData.getData("text"))
          // A whole code takes the place of what is there.
          if (event.defaultPrevented || text.length < length) return
          event.preventDefault()
          change(text, length)
        }}
        onFocus={(event) => {
          onFocus?.(event)
          goTo(value.length)
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setSelection(null)
        }}
        onClick={(event) => {
          const boxes = event.currentTarget.parentElement!.querySelectorAll(
            "[data-slot=code-input-box]"
          )
          const index = [...boxes].findIndex(
            (box) => event.clientX <= box.getBoundingClientRect().right
          )
          goTo(index < 0 ? value.length : index)
        }}
        // Selecting all of it is the only change that is not ours.
        onSelect={(event) => {
          const { selectionStart, selectionEnd } = event.currentTarget
          if (
            value.length > 1 &&
            selectionStart === 0 &&
            selectionEnd === value.length
          )
            setSelection((now) =>
              now && now[1] === value.length && now[0] === 0
                ? now
                : [0, value.length]
            )
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (
            event.defaultPrevented ||
            !selection ||
            event.metaKey ||
            event.ctrlKey ||
            event.altKey
          )
            return
          const next = {
            ArrowLeft: selection[0] - 1,
            ArrowRight: selection[0] + 1,
            Home: 0,
            End: value.length,
          }[event.key]
          if (next !== undefined) {
            event.preventDefault()
            goTo(next)
          }
        }}
      />
    </div>
  )
}

export { CodeInput }
