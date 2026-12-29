"use client"

import * as React from "react"
import { useComposedRefs } from "radix-ui/internal"

import { cn } from "@/lib/utils"
import { inputFill } from "@/registry/carat/ui/input"

/** Grows with its text from three lines to eight, then scrolls. */
function Textarea({
  ref,
  className,
  value,
  rows = 3,
  onInput,
  ...props
}: React.ComponentProps<"textarea">) {
  const areaRef = React.useRef<HTMLTextAreaElement>(null)
  const composedRef = useComposedRefs(ref, areaRef)

  React.useLayoutEffect(() => {
    if (areaRef.current) fit(areaRef.current)
  }, [value])

  return (
    <textarea
      ref={composedRef}
      data-slot="textarea"
      rows={rows}
      value={value}
      onInput={(event) => {
        onInput?.(event)
        fit(event.currentTarget)
      }}
      className={cn(
        "block field-sizing-content max-h-47 min-h-22 w-full min-w-0 resize-none rounded-[var(--radius-card,24px)] px-4 py-3.5 text-base/5 font-semibold text-foreground caret-primary",
        "inset-ring-ring outline-hidden transition-shadow duration-150 ease-linear focus:inset-ring-2",
        "aria-invalid:inset-ring-[color:var(--danger,var(--destructive))] not-focus:aria-invalid:inset-ring",
        "placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed disabled:opacity-40",
        inputFill,
        className
      )}
      {...props}
    />
  )
}

// Older browsers, such as the web views of older iPhones, cannot size a field
// to its text, so the height is measured there. CSS still sets the limits.
function fit(area: HTMLTextAreaElement) {
  if (CSS.supports("field-sizing", "content")) return
  area.style.height = "auto"
  area.style.height = `${area.scrollHeight}px`
}

export { Textarea }
