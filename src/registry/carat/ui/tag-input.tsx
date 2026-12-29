"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { rankMatch } from "@/registry/carat/lib/search"
import { useOptionList } from "@/registry/carat/ui/command"
import {
  MenuHighlight,
  menuItemClasses,
  menuWindowClasses,
} from "@/registry/carat/ui/dropdown-menu"
import { inputFill } from "@/registry/carat/ui/input"

// Commas of Latin and Persian, and the lines of a list that is pasted.
const separators = /[,،;؛\n\t]/

/** Several short words in one field. Enter or a comma ends each of them. */
function TagInput({
  className,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  suggestions = [],
  isValid = () => true,
  max = Infinity,
  removeLabel = (tag) => `Remove ${tag}`,
  suggestionsLabel = "Suggestions",
  container,
  name,
  disabled,
  placeholder,
  onFocus,
  onBlur,
  onKeyDown,
  onPaste,
  ...props
}: Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange" | "max" | "type"
> & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Offered while people type. They can still write their own. */
  suggestions?: string[]
  /** Tags that are not get another color. Say why in a FieldError. */
  isValid?: (tag: string) => boolean
  max?: number
  /** The name of the button of a tag, for screen readers. */
  removeLabel?: (tag: string) => string
  suggestionsLabel?: string
  /** Where the suggestions render. The end of the body by default. */
  container?: React.ComponentProps<typeof PopoverPrimitive.Portal>["container"]
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const tags = valueProp ?? ownValue
  const [text, setText] = React.useState("")
  const [open, setOpen] = React.useState(false)
  // Backspace first picks the last tag, so none is lost by accident.
  const [isLastPicked, setIsLastPicked] = React.useState(false)
  const { active, highlight, setList, press, fieldProps } = useOptionList()
  const fieldRef = React.useRef<HTMLDivElement>(null)
  // The list renders outside the page's own dir, so it takes the field's.
  const [dir, setDir] = React.useState<"ltr" | "rtl">()
  const listId = React.useId()

  const results = text.trim()
    ? suggestions
        .filter((tag) => !tags.includes(tag))
        .map((tag) => ({ tag, rank: rankMatch(text, tag) }))
        .filter(({ rank }) => rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .slice(0, 6)
        .map(({ tag }) => tag)
    : []
  const isOpen = open && results.length > 0

  const change = (next: string[]) => {
    setIsLastPicked(false)
    setOwnValue(next)
    onValueChange?.(next)
  }

  const add = (words: string[]) => {
    const next = [
      ...new Set([
        ...tags,
        ...words.map((word) => word.trim()).filter(Boolean),
      ]),
    ].slice(0, Math.max(max, tags.length))
    if (next.length !== tags.length) change(next)
  }

  const type = (next: string) => {
    setIsLastPicked(false)
    highlight(null)
    // What is after the last comma is still being typed.
    const words = next.split(separators)
    const rest = words.pop() ?? ""
    if (words.length) add(words)
    setText(rest.trimStart())
    if (fieldRef.current)
      setDir(getComputedStyle(fieldRef.current).direction as "ltr" | "rtl")
    setOpen(true)
  }

  const finish = (word = text) => {
    add([word])
    setText("")
    highlight(null)
  }

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <div
          ref={fieldRef}
          data-slot="tag-input"
          role="group"
          aria-label={props["aria-label"]}
          aria-labelledby={props["aria-labelledby"]}
          className={cn(
            "flex min-h-12 w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 rounded-[var(--radius-card,24px)] p-2",
            "inset-ring-ring transition-shadow duration-150 ease-linear has-[input:focus]:inset-ring-2",
            "has-[input[aria-invalid=true]]:inset-ring-[color:var(--danger,var(--destructive))] has-[input[aria-invalid=true]:not(:focus)]:inset-ring",
            disabled && "cursor-not-allowed opacity-40",
            inputFill,
            className
          )}
          onMouseDown={(event) => {
            const input = event.currentTarget.querySelector("input")
            if (disabled || event.target === input) return
            event.preventDefault()
            input?.focus()
          }}
        >
          {tags.map((tag, i) => {
            const isPicked = isLastPicked && i === tags.length - 1
            return (
              <span
                key={tag}
                data-slot="tag"
                data-picked={isPicked || undefined}
                className={cn(
                  "inline-flex h-8 max-w-full min-w-0 items-center gap-1 rounded-full ps-3 pe-1 text-[15px]/5 font-bold inset-ring-ring data-picked:inset-ring-2",
                  isValid(tag)
                    ? "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]"
                    : "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]"
                )}
              >
                <span dir="auto" className="truncate">
                  {tag}
                </span>
                <button
                  type="button"
                  // The keyboard uses Backspace.
                  tabIndex={-1}
                  aria-label={removeLabel(tag)}
                  disabled={disabled}
                  onClick={() => change(tags.filter((other) => other !== tag))}
                  className="relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-current/15 disabled:pointer-events-none pointer-coarse:after:absolute pointer-coarse:after:-inset-1"
                >
                  <IconPlaceholder
                    hugeicons="Cancel01Icon"
                    lucide="XIcon"
                    tabler="IconX"
                    phosphor="XIcon"
                    remixicon="RiCloseLine"
                    aria-hidden
                    className="size-4"
                  />
                </button>
              </span>
            )
          })}
          <input
            {...props}
            {...(suggestions.length > 0 && {
              ...fieldProps,
              "aria-expanded": isOpen,
              "aria-controls": isOpen ? listId : undefined,
            })}
            enterKeyHint="enter"
            disabled={disabled}
            placeholder={tags.length ? undefined : placeholder}
            value={text}
            className="h-8 min-w-16 flex-1 bg-transparent px-2 text-base/5 font-semibold text-foreground caret-primary outline-hidden placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed"
            onChange={(event) => type(event.target.value)}
            onPaste={(event) => {
              onPaste?.(event)
              const pasted = event.clipboardData.getData("text")
              // An input would join the lines of a list into one word.
              if (event.defaultPrevented || !separators.test(pasted.trim()))
                return
              event.preventDefault()
              add((text + pasted).split(separators))
              setText("")
            }}
            onFocus={onFocus}
            onBlur={(event) => {
              onBlur?.(event)
              // What is typed counts, also without Enter.
              if (text.trim()) finish()
              setOpen(false)
              setIsLastPicked(false)
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              if (event.defaultPrevented || event.nativeEvent.isComposing)
                return
              if (isOpen && press(event.key)) event.preventDefault()
              else if (event.key === "Enter" && text.trim()) {
                event.preventDefault()
                finish()
              } else if (event.key === "Escape" && isOpen) {
                event.stopPropagation()
                setOpen(false)
              } else if (event.key === "Backspace" && !text && tags.length) {
                if (isLastPicked) change(tags.slice(0, -1))
                else setIsLastPicked(true)
              } else if (isLastPicked) setIsLastPicked(false)
            }}
          />
          <span role="status" className="sr-only">
            {isLastPicked && removeLabel(tags[tags.length - 1])}
          </span>
          {name &&
            tags.map((tag) => (
              <input
                key={tag}
                type="hidden"
                name={name}
                value={tag}
                disabled={disabled}
              />
            ))}
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          data-slot="tag-input-content"
          dir={dir}
          role="presentation"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          // The focus stays in the field the whole time.
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (fieldRef.current?.contains(event.target as Node))
              event.preventDefault()
          }}
          onMouseDown={(event) => event.preventDefault()}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") highlight(null)
          }}
          className={cn(
            menuWindowClasses,
            "w-(--radix-popover-trigger-width) min-w-40 origin-(--radix-popover-content-transform-origin) overflow-hidden"
          )}
        >
          <div
            ref={setList}
            id={listId}
            role="listbox"
            aria-label={suggestionsLabel}
            className="relative max-h-[min(20rem,var(--radix-popover-content-available-height))] overflow-y-auto overscroll-contain p-1.5"
          >
            <MenuHighlight />
            {results.map((tag) => (
              <Suggestion
                key={tag}
                tag={tag}
                active={active}
                highlight={highlight}
                onSelect={() => finish(tag)}
              />
            ))}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

function Suggestion({
  tag,
  active,
  highlight,
  onSelect,
}: {
  tag: string
  active: string | null
  highlight: (id: string) => void
  onSelect: () => void
}) {
  const id = React.useId()
  const isHighlighted = active === id

  return (
    <div
      id={id}
      role="option"
      aria-selected={isHighlighted}
      data-slot="tag-input-option"
      data-highlighted={isHighlighted ? "" : undefined}
      className={cn(menuItemClasses, "cursor-pointer")}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch" && !isHighlighted) highlight(id)
      }}
      onClick={onSelect}
    >
      <span dir="auto" className="min-w-0 truncate">
        {tag}
      </span>
    </div>
  )
}

export { TagInput }
