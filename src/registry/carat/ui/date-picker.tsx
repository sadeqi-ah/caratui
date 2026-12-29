"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { dayKey, toIsoDay } from "@/registry/carat/lib/dates"
import { Button } from "@/registry/carat/ui/button"
import {
  Calendar,
  type CalendarProps,
  type DateRange,
} from "@/registry/carat/ui/calendar"
import {
  Dialog,
  DialogBody,
  DialogClose,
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

type FieldProps = Omit<
  React.ComponentProps<"button">,
  "ref" | "value" | "defaultValue" | "children" | "type" | "onChange"
>

type CalendarOptions = Pick<
  CalendarProps,
  | "min"
  | "max"
  | "isDisabled"
  | "defaultMonth"
  | "locale"
  | "weekStartsOn"
  | "previousLabel"
  | "nextLabel"
>

type Preset<T> = { label: string; value: T }

type DatePickerProps = FieldProps &
  CalendarOptions & {
    placeholder?: string
    /** The title of the sheet on phones, and the name of the window. */
    title?: string
    doneLabel?: string
    /** Where the window renders. The end of the body by default. */
    container?: React.ComponentProps<typeof PopoverContent>["container"]
  } & (
    | {
        mode?: "single"
        value?: Date | null
        defaultValue?: Date | null
        onValueChange?: (value: Date | null) => void
        /** Buttons above the calendar, such as "Tomorrow". */
        presets?: Preset<Date>[]
      }
    | {
        mode: "range"
        value?: DateRange | null
        defaultValue?: DateRange | null
        onValueChange?: (value: DateRange | null) => void
        /** Buttons above the calendar, such as "7 days". */
        presets?: Preset<DateRange>[]
      }
  )

const wide = "(min-width: 40rem)"
const subscribeToWidth = (change: () => void) => {
  const query = matchMedia(wide)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}
const isWideNow = () => matchMedia(wide).matches
const isWideOnServer = () => true

// Starts on the picked day instead of the first button of the window.
const focusDay = (event: Event) => {
  const day = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(
    "[data-day][tabindex='0']"
  )
  if (!day) return
  event.preventDefault()
  day.focus()
}

const isSameDay = (a?: Date, b?: Date) =>
  a && b ? dayKey(a) === dayKey(b) : a === b

/**
 * A field that opens a calendar: a small window next to it, and a sheet on
 * phones. With a name, a form gets 2026-12-24, and a range has a slash between
 * its two days.
 */
function DatePicker({
  className,
  mode = "single",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  presets,
  min,
  max,
  isDisabled,
  defaultMonth,
  locale = "en-US",
  weekStartsOn,
  previousLabel,
  nextLabel,
  placeholder = "Pick a date",
  title = placeholder,
  doneLabel = "Done",
  container,
  name,
  disabled,
  ...props
}: DatePickerProps) {
  const isWide = React.useSyncExternalStore(
    subscribeToWidth,
    isWideNow,
    isWideOnServer
  )
  const [open, setOpen] = React.useState(false)
  // The window renders outside the page's own dir, so it takes the field's.
  const fieldRef = React.useRef<HTMLButtonElement>(null)
  const [dir, setDir] = React.useState<"ltr" | "rtl">()
  const onOpenChange = (next: boolean) => {
    if (next && fieldRef.current)
      setDir(getComputedStyle(fieldRef.current).direction as "ltr" | "rtl")
    setOpen(next)
  }
  const [ownValue, setOwnValue] = React.useState<Date | DateRange | null>(
    defaultValue
  )
  const value = valueProp === undefined ? ownValue : valueProp
  const range = value instanceof Date ? { from: value, to: value } : value
  // Shows the month of a preset, which may not be the one in view.
  const [version, setVersion] = React.useState(0)

  const change = (next: Date | DateRange | null) => {
    setOwnValue(next)
    ;(onValueChange as ((value: Date | DateRange | null) => void) | undefined)?.(
      next
    )
  }

  const format = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
  const text = !range
    ? ""
    : range.to && !isSameDay(range.from, range.to)
      ? format.formatRange(range.from, range.to)
      : format.format(range.from)

  const field = (
    <button
      ref={fieldRef}
      type="button"
      data-slot="date-picker"
      data-state={open ? "open" : "closed"}
      disabled={disabled}
      className={cn(
        "relative flex h-12 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[var(--radius-field,9999px)] ps-4 pe-3.5 text-base/5 font-semibold text-foreground select-none",
        "inset-ring-ring outline-hidden transition-[box-shadow,background-color] duration-150 ease-linear focus-visible:inset-ring-2 data-[state=open]:inset-ring-2",
        "aria-invalid:inset-ring-[color:var(--danger,var(--destructive))] aria-invalid:not-focus-visible:not-data-[state=open]:inset-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        inputFill,
        className
      )}
      {...props}
    >
      <span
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

  const presetRow = presets && presets.length > 0 && (
    <div className="flex flex-wrap gap-2 pointer-coarse:gap-y-3">
      {presets.map((preset) => (
        <Button
          key={preset.label}
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            change(preset.value)
            setVersion(version + 1)
          }}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  )

  const calendarOptions = {
    min,
    max,
    isDisabled,
    defaultMonth: range ? undefined : defaultMonth,
    locale,
    weekStartsOn,
    previousLabel,
    nextLabel,
  }
  const calendar =
    mode === "range" ? (
      <Calendar
        key={version}
        {...calendarOptions}
        mode="range"
        value={value instanceof Date ? null : value}
        onValueChange={(next) => {
          change(next)
          if (isWide && next?.to) setOpen(false)
        }}
      />
    ) : (
      <Calendar
        key={version}
        {...calendarOptions}
        value={value instanceof Date ? value : null}
        onValueChange={(next) => {
          change(next)
          setOpen(false)
        }}
      />
    )

  return (
    <>
      {isWide ? (
        <Popover open={open} onOpenChange={onOpenChange}>
          <PopoverTrigger asChild>{field}</PopoverTrigger>
          <PopoverContent
            dir={dir}
            lang={props.lang ?? locale}
            align="start"
            aria-label={title}
            container={container}
            onOpenAutoFocus={focusDay}
            className="w-85.5 gap-2 p-3"
          >
            {presetRow}
            {calendar}
          </PopoverContent>
        </Popover>
      ) : (
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogTrigger asChild>{field}</DialogTrigger>
          <DialogContent
            dir={dir}
            lang={props.lang ?? locale}
            container={container}
            showCloseButton={false}
            onOpenAutoFocus={focusDay}
            aria-describedby={undefined}
          >
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
            </DialogHeader>
            <DialogBody className="px-3">
              {presetRow && <div className="px-1 pt-1">{presetRow}</div>}
              {calendar}
            </DialogBody>
            {mode === "range" && (
              <DialogFooter>
                <DialogClose asChild>
                  <Button>{doneLabel}</Button>
                </DialogClose>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      )}
      {name && (
        <input
          type="hidden"
          name={name}
          disabled={disabled}
          value={
            range
              ? mode === "range"
                ? `${toIsoDay(range.from)}/${toIsoDay(range.to ?? range.from)}`
                : toIsoDay(range.from)
              : ""
          }
        />
      )}
    </>
  )
}

export { DatePicker, type DatePickerProps }
