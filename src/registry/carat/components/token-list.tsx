"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import { DialogContent } from "@/registry/carat/ui/dialog"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"
import { Skeleton } from "@/registry/carat/ui/skeleton"

type TokenListContextValue = {
  value?: string
  onValueChange?: (value: string) => void
  /** The id of the highlighted option. */
  active: string | null
  list: HTMLElement | null
  setList: (list: HTMLElement | null) => void
  highlight: (id: string | null) => void
}

const TokenListContext = React.createContext<TokenListContextValue | null>(null)

function useTokenList() {
  const context = React.useContext(TokenListContext)
  if (!context) throw new Error("This part must be used within a TokenList.")
  return context
}

const enabledOptions = (list: HTMLElement | null) =>
  Array.from(
    list?.querySelectorAll<HTMLElement>(
      "[role=option]:not([aria-disabled=true])"
    ) ?? []
  )

const scrollerOf = (list: HTMLElement | null) =>
  list?.closest("[data-slot=token-list-content]")

/**
 * Picks one token. Focus stays in the search field, and the arrow keys move a
 * highlight through whatever options are on the screen. Which tokens match the
 * search is up to you: render only those.
 */
function TokenList({
  className,
  value,
  onValueChange,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue"> & {
  /** The chosen token. */
  value?: string
  /** Also called for the token that was already chosen, so a dialog can close. */
  onValueChange?: (value: string) => void
}) {
  const [active, setActive] = React.useState<string | null>(null)
  const [list, setList] = React.useState<HTMLElement | null>(null)

  // Results may arrive later and from anywhere, so watch the list itself. The
  // highlight goes when its option does.
  React.useEffect(() => {
    if (!list) return
    const observer = new MutationObserver(() =>
      setActive((active) =>
        enabledOptions(list).some((option) => option.id === active)
          ? active
          : null
      )
    )
    observer.observe(list, {
      childList: true,
      subtree: true,
      attributeFilter: ["aria-disabled"],
    })
    return () => observer.disconnect()
  }, [list])

  const context = React.useMemo(
    () => ({
      value,
      onValueChange,
      active,
      list,
      setList,
      highlight: setActive,
    }),
    [value, onValueChange, active, list]
  )

  return (
    <TokenListContext.Provider value={context}>
      <div
        data-slot="token-list"
        className={cn(
          "flex min-h-0 w-full min-w-0 flex-col in-data-[slot=dialog-content]:flex-1",
          className
        )}
        {...props}
      />
    </TokenListContext.Provider>
  )
}

function TokenListSearch({
  className,
  value,
  onValueChange,
  clearLabel = "Clear",
  onKeyDown,
  ...props
}: Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "value" | "defaultValue" | "onChange"
> & {
  value: string
  onValueChange: (value: string) => void
  clearLabel?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const { active, list, highlight } = useTokenList()

  React.useEffect(() => {
    highlight(null)
    scrollerOf(list)?.scrollTo(0, 0)
  }, [value, list, highlight])

  const move = (step: 1 | -1) => {
    const options = enabledOptions(list)
    if (!options.length) return
    const from = options.findIndex((option) => option.id === active)
    const to =
      from < 0
        ? step > 0
          ? 0
          : options.length - 1
        : (from + step + options.length) % options.length
    highlight(options[to].id)
    // The first one also brings back the label above it.
    if (to === 0) scrollerOf(list)?.scrollTo(0, 0)
    else options[to].scrollIntoView({ block: "nearest" })
  }

  return (
    <InputGroup
      data-slot="token-list-search"
      className={cn(
        "shrink-0 in-data-[slot=dialog-content]:mx-4 in-data-[slot=dialog-content]:w-auto",
        className
      )}
    >
      <InputGroupAddon>
        <IconPlaceholder
          hugeicons="Search01Icon"
          lucide="SearchIcon"
          tabler="IconSearch"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
          aria-hidden
        />
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={list !== null}
        aria-controls={list?.id}
        aria-activedescendant={active ?? undefined}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing) return
          if (event.key === "ArrowDown") move(1)
          else if (event.key === "ArrowUp") move(-1)
          else if (event.key === "Enter") {
            // Only what is highlighted is picked, never a guess. Without a
            // highlight, Enter puts the phone's keyboard away.
            const option = enabledOptions(list).find(({ id }) => id === active)
            if (option) option.click()
            else if (matchMedia("(pointer: coarse)").matches)
              event.currentTarget.blur()
          } else return
          event.preventDefault()
        }}
        {...props}
      />
      {value !== "" && (
        <InputGroupAddon align="inline-end">
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={clearLabel}
            className="text-muted-foreground"
            onClick={() => {
              onValueChange("")
              inputRef.current?.focus()
            }}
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
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

/** Scrolls below the search field. Holds the options, or what replaces them. */
function TokenListContent({
  className,
  onTouchMove,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="token-list-content"
      tabIndex={-1}
      className={cn(
        "relative flex min-h-0 flex-1 scroll-py-4 flex-col gap-2 overflow-y-auto overscroll-contain pt-4 [scrollbar-width:none] outline-hidden *:shrink-0",
        "in-data-[slot=dialog-content]:px-4 in-data-[slot=dialog-content]:pb-[max(var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)),1rem)]",
        className
      )}
      // Scrolling puts the phone's keyboard away, since it covers the list.
      onTouchMove={(event) => {
        onTouchMove?.(event)
        const focused = document.activeElement
        if (focused instanceof HTMLInputElement) focused.blur()
      }}
      {...props}
    />
  )
}

/** Give it an aria-label. */
function TokenListOptions({
  className,
  onMouseDown,
  onPointerLeave,
  ...props
}: Omit<React.ComponentProps<"div">, "ref">) {
  const id = React.useId()
  const { setList, highlight } = useTokenList()

  return (
    <div
      id={id}
      {...props}
      ref={setList}
      role="listbox"
      data-slot="token-list-options"
      className={cn("group/token-options flex flex-col gap-4", className)}
      // Keeps the focus in the search field.
      onMouseDown={(event) => {
        onMouseDown?.(event)
        event.preventDefault()
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (event.pointerType !== "touch") highlight(null)
      }}
    />
  )
}

function TokenListGroup({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label?: React.ReactNode }) {
  const id = React.useId()

  return (
    <div
      data-slot="token-list-group"
      role="group"
      aria-labelledby={label != null ? id : undefined}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {label != null && (
        <div
          id={id}
          data-slot="token-list-label"
          className="px-4 text-[13px]/[18px] font-bold text-muted-foreground"
        >
          {label}
        </div>
      )}
      <div role="presentation" className={panelClasses}>
        <RowHighlight />
        {children}
      </div>
    </div>
  )
}

const panelClasses =
  "relative flex min-w-0 flex-col rounded-[var(--radius-card,24px)] bg-card p-1.5 text-card-foreground"
const rowClasses =
  "relative flex min-h-15 min-w-0 items-center gap-3 rounded-[var(--radius-row,18px)] px-2.5 py-2"

function TokenOption({
  className,
  value,
  disabled = false,
  children,
  onClick,
  onPointerMove,
  ...props
}: React.ComponentProps<"div"> & { value: string; disabled?: boolean }) {
  const id = React.useId()
  const list = useTokenList()
  const selected = list.value === value
  const active = list.active === id && !disabled

  return (
    <div
      {...props}
      id={id}
      role="option"
      data-slot="token-option"
      data-highlighted={active ? "" : undefined}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      className={cn(
        rowClasses,
        "cursor-pointer select-none active:bg-accent aria-disabled:pointer-events-none aria-disabled:opacity-40",
        // The check has its place in every row, so the balances stay in line.
        "group-has-aria-selected/token-options:pe-10.5",
        className
      )}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.pointerType !== "touch" && !active && !disabled)
          list.highlight(id)
      }}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !disabled) list.onValueChange?.(value)
      }}
    >
      {children}
      {selected && (
        <IconPlaceholder
          hugeicons="Tick02Icon"
          lucide="CheckIcon"
          tabler="IconCheck"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
          aria-hidden
          className="absolute end-2.5 size-5 text-primary"
        />
      )}
    </div>
  )
}

/** Two lines of text. The end one is for the balance, and is never cut. */
function TokenOptionContent({
  className,
  align = "start",
  ...props
}: React.ComponentProps<"span"> & { align?: "start" | "end" }) {
  return (
    <span
      data-slot="token-option-content"
      data-align={align}
      className={cn(
        "group/token-content flex flex-col gap-0.5",
        align === "end"
          ? "shrink-0 items-end whitespace-nowrap tabular-nums"
          : "min-w-0 flex-1 items-start",
        className
      )}
      {...props}
    />
  )
}

// Names are often Latin in a right-to-left app. With their own direction, a long
// one is still cut at its end.
function TokenOptionTitle({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="token-option-title"
      dir="auto"
      className={cn(
        "block max-w-full truncate text-base/5 font-semibold group-data-[align=end]/token-content:text-[15px]",
        className
      )}
      {...props}
    />
  )
}

function TokenOptionDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="token-option-description"
      className={cn(
        "flex h-4 max-w-full items-center gap-1.5 text-[13px]/4 font-medium whitespace-nowrap text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

/** Stands for the options until they arrive. */
function TokenListLoading({
  className,
  rows = 5,
  label = "Loading tokens",
  ...props
}: React.ComponentProps<"div"> & { rows?: number; label?: string }) {
  return (
    <div
      data-slot="token-list-loading"
      role="status"
      className={cn(panelClasses, className)}
      {...props}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} aria-hidden className={rowClasses}>
          <Skeleton className="size-9 rounded-full" />
          <TokenOptionContent>
            <TokenOptionTitle>
              <Skeleton
                variant="text"
                className={["w-21", "w-26", "w-18", "w-24", "w-20"][row % 5]}
              />
            </TokenOptionTitle>
            <TokenOptionDescription>
              <Skeleton variant="text" className="w-11" />
            </TokenOptionDescription>
          </TokenOptionContent>
          <Skeleton variant="text" className="w-14" />
        </div>
      ))}
    </div>
  )
}

/** Says why there are no options. A button can follow the text. */
function TokenListMessage({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="token-list-message"
      role="status"
      className={cn(
        "flex flex-col items-center gap-1 px-6 pt-14 pb-6 text-center text-[15px]/5 font-medium text-balance text-muted-foreground [&>button]:mt-3",
        className
      )}
      {...props}
    />
  )
}

function TokenListMessageTitle({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="token-list-message-title"
      className={cn("text-base/5 font-semibold text-foreground", className)}
      {...props}
    />
  )
}

/** A warning below the options, such as for a token nobody has checked. */
function TokenListWarning({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="token-list-warning"
      role="status"
      className={cn(
        "flex gap-2 px-4 pt-1 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    >
      <IconPlaceholder
        hugeicons="Alert02Icon"
        lucide="TriangleAlertIcon"
        tabler="IconAlertTriangle"
        phosphor="WarningIcon"
        remixicon="RiAlertLine"
        aria-hidden
        className="size-4.5 shrink-0 text-[color:var(--warning,var(--foreground))]"
      />
      <span className="min-w-0">{children}</span>
    </div>
  )
}

/**
 * A DialogContent for a TokenList. Its height never follows the results, so it
 * does not jump while typing. On a phone it is tall enough to show some of them
 * above the keyboard, which only opens when the search field is pressed.
 */
function TokenListDialogContent({
  className,
  onOpenAutoFocus,
  ...props
}: React.ComponentProps<typeof DialogContent>) {
  return (
    <DialogContent
      className={cn("h-full pb-0 sm:h-126", className)}
      onOpenAutoFocus={(event) => {
        onOpenAutoFocus?.(event)
        if (event.defaultPrevented) return
        if (!window.matchMedia("(pointer: coarse)").matches) return
        event.preventDefault()
        ;(event.currentTarget as HTMLElement).focus()
      }}
      {...props}
    />
  )
}

export {
  TokenList,
  TokenListContent,
  TokenListDialogContent,
  TokenListGroup,
  TokenListLoading,
  TokenListMessage,
  TokenListMessageTitle,
  TokenListOptions,
  TokenListSearch,
  TokenListWarning,
  TokenOption,
  TokenOptionContent,
  TokenOptionDescription,
  TokenOptionTitle,
}
