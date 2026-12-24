"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { rankMatch } from "@/registry/carat/lib/search"
import { useOptionList } from "@/registry/carat/ui/command"
import {
  MenuCheck,
  MenuHighlight,
  menuCheckClasses,
  menuDetailClasses,
  menuItemClasses,
  menuWindowClasses,
} from "@/registry/carat/ui/dropdown-menu"
import { InputGroup, InputGroupInput } from "@/registry/carat/ui/input-group"
import { Spinner } from "@/registry/carat/ui/spinner"

type ComboboxOption = {
  value: string
  /** What is searched, and what the field shows once it is picked. */
  label: string
  /** Other words that should find it. */
  keywords?: string[]
  /** At the end of the row, such as a dial code. */
  detail?: React.ReactNode
  /** Before the label, such as a flag or an avatar. */
  media?: React.ReactNode
  disabled?: boolean
}

type ComboboxProps = Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "onChange"
> & {
  options: ComboboxOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Also called with "" when the list closes. For results from a server. */
  onSearchChange?: (search: string) => void
  /** Off when the options are already the results of the search. */
  filter?: boolean
  loading?: boolean
  loadingLabel?: string
  emptyLabel?: React.ReactNode
  /** Where the list renders. The end of the body by default. */
  container?: React.ComponentProps<typeof PopoverPrimitive.Portal>["container"]
}

/** A select to type in, for a list too long to look through. */
function Combobox({
  options,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onSearchChange,
  filter = true,
  loading = false,
  loadingLabel = "Loading",
  emptyLabel = "Nothing found",
  container,
  className,
  name,
  disabled,
  onFocus,
  onBlur,
  onKeyDown,
  onClick,
  ...props
}: ComboboxProps) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = valueProp === undefined ? ownValue : valueProp
  const selected = options.find((option) => option.value === value)
  // Remembers the label, since a search may leave the picked one out.
  const [picked, setPicked] = React.useState(selected)
  const label =
    selected?.label ?? (picked?.value === value ? picked?.label : undefined)

  const [open, setOpen] = React.useState(false)
  // Null until something is typed. Until then the list shows everything.
  const [search, setSearch] = React.useState<string | null>(null)
  const { active, highlight, setList, press, fieldProps } = useOptionList()
  const fieldRef = React.useRef<HTMLDivElement>(null)
  // The list renders outside the page's own dir, so it takes the field's.
  const [dir, setDir] = React.useState<"ltr" | "rtl">()
  const listId = React.useId()

  const results =
    filter && search?.trim()
      ? options
          .map((option) => ({
            option,
            rank: rankMatch(search, option.label, option.keywords),
          }))
          .filter(({ rank }) => rank > 0)
          .sort((a, b) => b.rank - a.rank)
          .map(({ option }) => option)
      : options

  const change = (next: ComboboxOption | null) => {
    setOwnValue(next?.value ?? null)
    setPicked(next ?? undefined)
    if (next?.value !== value) onValueChange?.(next?.value ?? null)
  }

  const show = () => {
    if (open || disabled || props.readOnly) return
    if (fieldRef.current)
      setDir(getComputedStyle(fieldRef.current).direction as "ltr" | "rtl")
    setOpen(true)
  }
  const close = () => {
    if (!open) return
    setOpen(false)
    setSearch(null)
    highlight(null)
    if (search) onSearchChange?.("")
  }

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(next) => (next ? show() : close())}
    >
      <PopoverPrimitive.Anchor asChild>
        <InputGroup
          ref={fieldRef}
          data-slot="combobox"
          className={cn("cursor-text pe-3.5", className)}
          onClick={(event) => {
            if (disabled) return
            const input = event.currentTarget.querySelector("input")
            if (event.target !== input) input?.focus()
            show()
          }}
        >
          <InputGroupInput
            {...props}
            {...fieldProps}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            enterKeyHint="done"
            disabled={disabled}
            value={search ?? label ?? ""}
            onChange={(event) => {
              const next = event.target.value
              setSearch(next)
              highlight(null)
              show()
              onSearchChange?.(next)
              // An emptied field means no choice.
              if (next === "") change(null)
            }}
            onClick={onClick}
            onFocus={(event) => {
              onFocus?.(event)
              // Typing replaces the choice instead of adding to it. A search in
              // progress stays, such as after a look at another window.
              if (search === null) event.currentTarget.select()
            }}
            onBlur={(event) => {
              onBlur?.(event)
              close()
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              if (event.defaultPrevented || event.nativeEvent.isComposing)
                return
              if (event.key === "Escape" && open) {
                event.stopPropagation()
                close()
              } else if (!open) {
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
                show()
              } else if (!press(event.key, { takeBest: !!search?.trim() }))
                return
              event.preventDefault()
            }}
          />
          <IconPlaceholder
            hugeicons="ArrowDown01Icon"
            lucide="ChevronDownIcon"
            tabler="IconChevronDown"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
            aria-hidden
            className="size-5 shrink-0 text-muted-foreground"
          />
          {name && (
            <input
              type="hidden"
              name={name}
              value={value ?? ""}
              disabled={disabled}
            />
          )}
        </InputGroup>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          data-slot="combobox-content"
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
            "flex w-(--radix-popover-trigger-width) min-w-40 origin-(--radix-popover-content-transform-origin) flex-col overflow-hidden"
          )}
        >
          <div
            ref={setList}
            id={listId}
            role="listbox"
            aria-label={props["aria-label"] ?? "Options"}
            aria-busy={loading || undefined}
            className="relative max-h-[min(20rem,var(--radix-popover-content-available-height))] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 empty:hidden"
          >
            {!loading && results.length > 0 && (
              <>
                <MenuHighlight />
                {results.map((option) => (
                  <Option
                    key={option.value}
                    option={option}
                    selected={option.value === value}
                    active={active}
                    highlight={highlight}
                    onSelect={() => {
                      change(option)
                      close()
                    }}
                  />
                ))}
              </>
            )}
          </div>
          <div
            role="status"
            className="flex h-18 items-center justify-center gap-2.5 px-4 text-center text-[15px]/5 font-medium text-muted-foreground empty:hidden"
          >
            {loading ? (
              <>
                <Spinner aria-hidden className="size-5" />
                {loadingLabel}
              </>
            ) : (
              results.length === 0 && emptyLabel
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

function Option({
  option,
  selected,
  active,
  highlight,
  onSelect,
}: {
  option: ComboboxOption
  selected: boolean
  active: string | null
  highlight: (id: string) => void
  onSelect: () => void
}) {
  const id = React.useId()
  const highlighted = active === id && !option.disabled

  return (
    <div
      id={id}
      role="option"
      data-slot="combobox-option"
      data-highlighted={highlighted ? "" : undefined}
      data-disabled={option.disabled ? "" : undefined}
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      className={cn(menuItemClasses, "cursor-pointer")}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch" && !highlighted && !option.disabled)
          highlight(id)
      }}
      onClick={() => !option.disabled && onSelect()}
    >
      {option.media}
      <span dir="auto" className="min-w-0 flex-1 truncate">
        {option.label}
      </span>
      {option.detail != null && (
        <span className={cn(menuDetailClasses, "tabular-nums")}>
          {option.detail}
        </span>
      )}
      <span className={menuCheckClasses}>{selected && <MenuCheck />}</span>
    </div>
  )
}

export { Combobox, type ComboboxOption }
