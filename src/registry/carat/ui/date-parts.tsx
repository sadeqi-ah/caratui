"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import { inputFill } from "@/registry/carat/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/carat/ui/popover"

const wide = "(min-width: 40rem)"
const subscribeToWidth = (change: () => void) => {
  const query = matchMedia(wide)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}
const isWideNow = () => matchMedia(wide).matches
const isWideOnServer = () => true

/** Whether there is room for a small window, or it has to be a sheet. */
const useIsWide = () =>
  React.useSyncExternalStore(subscribeToWidth, isWideNow, isWideOnServer)

type Direction = "ltr" | "rtl"

const getDirection = (element: Element) =>
  getComputedStyle(element).direction as Direction

// Starts on the picked day instead of the first button of the window.
const focusDay = (event: Event) => {
  const day = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(
    "[data-day][tabindex='0']"
  )
  if (!day) return
  event.preventDefault()
  day.focus()
}

type Preset<T> = {
  label: string
  /** A function when it depends on today, which it then reads when pressed. */
  value: T | (() => T)
}

const readPreset = <T extends object>({ value }: Preset<T>): T =>
  typeof value === "function" ? (value as () => T)() : value

/** Buttons above a calendar, such as "Tomorrow". */
function DatePresets<T extends object>({
  presets,
  onPick,
}: {
  presets?: Preset<T>[]
  onPick: (value: T) => void
}) {
  if (!presets?.length) return null

  return (
    <div
      data-slot="date-presets"
      className="flex flex-wrap gap-2 pointer-coarse:gap-y-3"
    >
      {presets.map((preset) => (
        <Button
          key={preset.label}
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => onPick(readPreset(preset))}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  )
}

type DateFieldProps = Omit<
  React.ComponentProps<"button">,
  "ref" | "value" | "defaultValue" | "children" | "type" | "onChange"
>

/**
 * A field that opens a window with a calendar: next to it on a wide screen, and
 * as a sheet on phones.
 */
function DateField({
  className,
  slot,
  open,
  onOpenChange,
  text,
  placeholder,
  title,
  locale,
  container,
  controls,
  footer,
  children,
  ...props
}: DateFieldProps & {
  /** The data-slot of the field. */
  slot: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** What is picked, as people read it. */
  text: string
  placeholder: string
  title: string
  locale: string
  container?: React.ComponentProps<typeof PopoverContent>["container"]
  /** What stays in view when the calendar has to scroll in a small window. */
  controls?: React.ReactNode
  /** The buttons at the end. */
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  const isWide = useIsWide()
  const textId = React.useId()
  // The window renders outside the page's own dir, so it takes the field's.
  const fieldRef = React.useRef<HTMLButtonElement>(null)
  const [dir, setDir] = React.useState<Direction>()
  const change = (next: boolean) => {
    if (next && fieldRef.current) setDir(getDirection(fieldRef.current))
    onOpenChange(next)
  }

  const field = (
    <button
      ref={fieldRef}
      type="button"
      data-slot={slot}
      data-state={open ? "open" : "closed"}
      className={cn(
        "relative flex h-12 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[var(--radius-field,9999px)] ps-4 pe-3.5 text-base/5 font-semibold text-foreground select-none",
        "inset-ring-ring outline-hidden transition-[box-shadow,background-color] duration-150 ease-linear focus-visible:inset-ring-2 data-[state=open]:inset-ring-2",
        "aria-invalid:inset-ring-[color:var(--danger,var(--destructive))] aria-invalid:not-focus-visible:not-data-[state=open]:inset-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        inputFill,
        className
      )}
      {...props}
      // A label takes the place of the text, so the text comes after it.
      aria-describedby={[textId, props["aria-describedby"]]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        id={textId}
        className={cn(
          "min-w-0 flex-1 truncate text-start",
          !text && "text-muted-foreground"
        )}
      >
        {text || placeholder}
      </span>
      <IconPlaceholder
        hugeicons="Calendar03Icon"
        lucide="CalendarIcon"
        tabler="IconCalendar"
        phosphor="CalendarBlankIcon"
        remixicon="RiCalendarLine"
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
    </button>
  )

  const windowProps = {
    dir,
    lang: props.lang ?? locale,
    container,
    onOpenAutoFocus: focusDay,
  }

  return isWide ? (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger asChild>{field}</PopoverTrigger>
      <PopoverContent
        {...windowProps}
        align="start"
        aria-label={title}
        className="w-85.5 gap-0 overflow-hidden p-0"
      >
        <div className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-3">
          {children}
        </div>
        {(controls || footer) && (
          <div className="flex shrink-0 flex-col gap-3 px-3 pb-3">
            {controls}
            {footer && (
              <div className="flex items-center justify-between gap-2">
                {footer}
              </div>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  ) : (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger asChild>{field}</DialogTrigger>
      <DialogContent
        {...windowProps}
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <DialogBody className="px-3 [&>[data-slot=date-presets]]:px-1 [&>[data-slot=date-presets]]:pt-1">
          {children}
          {controls}
        </DialogBody>
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

export {
  DateField,
  DatePresets,
  focusDay,
  getDirection,
  useIsWide,
  type DateFieldProps,
  type Preset,
}
