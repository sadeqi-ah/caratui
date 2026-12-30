"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { rankMatch } from "@/registry/carat/lib/search"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/registry/carat/ui/dialog"
import {
  menuDetailClasses,
  menuItemClasses,
  menuLabelClasses,
} from "@/registry/carat/ui/dropdown-menu"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"

// In the order they are seen, since the best matches move up.
const enabledOptions = (list: HTMLElement | null) =>
  Array.from(
    list?.querySelectorAll<HTMLElement>(
      "[role=option]:not([aria-disabled=true])"
    ) ?? []
  )
    .map((option) => ({ option, top: option.getBoundingClientRect().top }))
    .sort((a, b) => a.top - b.top)
    .map(({ option }) => option)

/**
 * The keyboard and pointer behavior of a list whose focus stays in a text
 * field. Nothing is highlighted until an arrow key or the pointer reaches it.
 */
function useOptionList() {
  const [active, setActive] = React.useState<string | null>(null)
  const [list, setList] = React.useState<HTMLElement | null>(null)

  // The highlight goes when its option does.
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

  return React.useMemo(() => {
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
      setActive(options[to].id)
      // The first one also brings back the label above it.
      if (to === 0) list?.scrollTo(0, 0)
      else options[to].scrollIntoView({ block: "nearest" })
    }

    return {
      active,
      list,
      setList,
      highlight: setActive,
      /** Handles a key of the field. Says if it did something. */
      press(key: string, { takeBest = false } = {}) {
        if (key === "ArrowDown") move(1)
        else if (key === "ArrowUp") move(-1)
        else if (key === "Enter") {
          const options = enabledOptions(list)
          const option =
            options.find(({ id }) => id === active) ??
            (takeBest ? options[0] : undefined)
          if (!option) return false
          option.click()
        } else return false
        return true
      },
      fieldProps: {
        role: "combobox",
        "aria-autocomplete": "list",
        "aria-expanded": list !== null,
        "aria-controls": list?.id,
        "aria-activedescendant": active ?? undefined,
        autoComplete: "off",
        autoCorrect: "off",
        autoCapitalize: "none",
        spellCheck: false,
      } as const,
    }
  }, [active, list])
}

type CommandContextValue = ReturnType<typeof useOptionList> & {
  search: string
  setSearch: (search: string) => void
}

const CommandContext = React.createContext<CommandContextValue | null>(null)

function useCommand() {
  const context = React.useContext(CommandContext)
  if (!context) throw new Error("This part must be used within a Command.")
  return context
}

/** Searches the actions and places of an app. */
function Command({ className, ...props }: React.ComponentProps<"div">) {
  const [search, setSearchState] = React.useState("")
  const options = useOptionList()
  const { highlight, list } = options

  const context = React.useMemo(
    () => ({
      ...options,
      search,
      setSearch: (next: string) => {
        setSearchState(next)
        highlight(null)
        list?.scrollTo(0, 0)
      },
    }),
    [options, search, highlight, list]
  )

  return (
    <CommandContext.Provider value={context}>
      <div
        data-slot="command"
        className={cn(
          "flex min-h-0 w-full min-w-0 flex-col overflow-hidden rounded-[calc(var(--radius-card,24px)+6px)] bg-popover text-popover-foreground",
          className
        )}
        {...props}
      />
    </CommandContext.Provider>
  )
}

function CommandInput({
  className,
  clearLabel = "Clear",
  onKeyDown,
  children,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange"> & {
  clearLabel?: string
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const { search, setSearch, press, fieldProps } = useCommand()

  return (
    <div
      data-slot="command-input"
      className={cn(
        "m-1.5 mb-0 flex h-12 shrink-0 items-center gap-2.5 ps-3.5 pe-2 text-muted-foreground",
        className
      )}
    >
      <IconPlaceholder
        hugeicons="Search01Icon"
        lucide="SearchIcon"
        tabler="IconSearch"
        phosphor="MagnifyingGlassIcon"
        remixicon="RiSearchLine"
        aria-hidden
        className="size-5 shrink-0"
      />
      <input
        ref={inputRef}
        {...fieldProps}
        enterKeyHint="go"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing) return
          if (press(event.key, { takeBest: search.trim() !== "" }))
            event.preventDefault()
        }}
        className="h-full min-w-0 flex-1 bg-transparent text-base/5 font-semibold text-foreground caret-primary outline-hidden placeholder:text-muted-foreground placeholder:opacity-100"
        {...props}
      />
      {search !== "" && (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            setSearch("")
            inputRef.current?.focus()
          }}
          className="relative flex size-8 shrink-0 items-center justify-center rounded-full hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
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
      )}
      {children}
    </div>
  )
}

function CommandList({
  className,
  onMouseDown,
  onPointerLeave,
  "aria-label": label = "Results",
  ...props
}: Omit<React.ComponentProps<"div">, "ref">) {
  const id = React.useId()
  const { setList, highlight } = useCommand()

  return (
    <div
      id={id}
      {...props}
      ref={setList}
      role="listbox"
      aria-label={label}
      data-slot="command-list"
      className={cn(
        "group/command-list relative flex max-h-88 min-h-0 scroll-py-1.5 flex-col overflow-y-auto overscroll-contain px-1.5 pb-1.5",
        className
      )}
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

/** Goes away when none of its items match. */
function CommandGroup({
  className,
  heading,
  children,
  ...props
}: React.ComponentProps<"div"> & { heading?: React.ReactNode }) {
  const id = React.useId()

  return (
    <div
      data-slot="command-group"
      role="group"
      aria-labelledby={heading != null ? id : undefined}
      className={cn(
        "relative isolate flex shrink-0 flex-col not-has-[[role=option]]:hidden",
        className
      )}
      {...props}
    >
      {/* Below the items, or it would cover the ones that move up by order. */}
      <RowHighlight className="inset-x-0 -z-1 bg-[var(--surface-accent,var(--accent))]" />
      {heading != null && (
        <div id={id} className={cn(menuLabelClasses, "-order-10")}>
          {heading}
        </div>
      )}
      {children}
    </div>
  )
}

function CommandItem({
  className,
  value,
  keywords,
  disabled = false,
  onSelect,
  onClick,
  onPointerMove,
  style,
  ...props
}: Omit<React.ComponentProps<"div">, "onSelect"> & {
  /** The text to search in, usually the same as the label. */
  value: string
  /** Other words that should find it. */
  keywords?: string[]
  disabled?: boolean
  onSelect?: (value: string) => void
}) {
  const id = React.useId()
  const command = useCommand()
  const rank = rankMatch(command.search, value, keywords)
  const active = command.active === id && !disabled
  if (!rank) return null

  return (
    <div
      {...props}
      id={id}
      role="option"
      data-slot="command-item"
      data-highlighted={active ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      aria-selected={active}
      aria-disabled={disabled || undefined}
      style={{ order: -rank, ...style }}
      className={cn(menuItemClasses, "cursor-pointer", className)}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.pointerType !== "touch" && !active && !disabled)
          command.highlight(id)
      }}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !disabled) onSelect?.(value)
      }}
    />
  )
}

/** The keys that do the same from anywhere. Hidden on touch screens. */
function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(menuDetailClasses, "pointer-coarse:hidden", className)}
      {...props}
    />
  )
}

/** Shown when nothing matches. Put it after the CommandList. */
function CommandEmpty({ className, ...props }: React.ComponentProps<"div">) {
  const { search } = useCommand()

  return (
    <div
      data-slot="command-empty"
      role="status"
      data-search={search}
      className={cn(
        "hidden flex-col items-center gap-1 px-6 pt-5 pb-8 text-center text-[15px]/5 font-medium text-balance text-muted-foreground [[data-slot=command-list]:not(:has([role=option]))~&]:flex",
        className
      )}
      {...props}
    />
  )
}

function CommandEmptyTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="command-empty-title"
      className={cn("text-base/5 font-semibold text-foreground", className)}
      {...props}
    />
  )
}

/**
 * A Command in a window, which fills the page on phones. With a shortcut such
 * as "k", ⌘K or Ctrl K opens and closes it.
 */
function CommandDialog({
  open,
  onOpenChange,
  shortcut,
  label = "Search",
  closeLabel = "Cancel",
  container,
  className,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  shortcut?: string
  label?: string
  closeLabel?: string
  container?: React.ComponentProps<typeof DialogContent>["container"]
  className?: string
  children: React.ReactNode
}) {
  React.useEffect(() => {
    if (!shortcut) return
    const press = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== shortcut ||
        !(event.metaKey || event.ctrlKey) ||
        event.shiftKey ||
        event.altKey
      )
        return
      event.preventDefault()
      onOpenChange(!open)
    }
    document.addEventListener("keydown", press)
    return () => document.removeEventListener("keydown", press)
  }, [shortcut, open, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        container={container}
        showCloseButton={false}
        showGrabber={false}
        aria-describedby={undefined}
        className={cn(
          "max-sm:-mt-12 max-sm:h-[calc(100%+3rem)] max-sm:shrink-0 max-sm:rounded-none max-sm:bg-background max-sm:pt-[var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px))] sm:max-w-140 sm:self-center sm:rounded-[calc(var(--radius-card,24px)+6px)] sm:bg-popover sm:[backdrop-filter:var(--glass,none)]",
          "max-sm:[&_[data-slot=command]]:flex-1 max-sm:[&_[data-slot=command]]:rounded-none max-sm:[&_[data-slot=command]]:bg-transparent max-sm:[&_[data-slot=command-list]]:max-h-none",
          "max-sm:[&_[data-slot=command-input]]:m-3 max-sm:[&_[data-slot=command-input]]:me-22 max-sm:[&_[data-slot=command-input]]:rounded-[var(--radius-field,9999px)] max-sm:[&_[data-slot=command-input]]:bg-[var(--field-page,var(--muted))]",
          className
        )}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        {children}
        <DialogClose className="absolute end-3 top-[calc(var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px))+0.75rem)] h-12 rounded-full px-3 text-[15px]/5 font-bold text-[color:var(--link,var(--primary))] outline-ring focus-visible:outline-2 sm:hidden">
          {closeLabel}
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandEmptyTitle,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  useOptionList,
}
