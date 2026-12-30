"use client"

import * as React from "react"

import { dayKey, formatDayRange, toIsoDay } from "@/registry/carat/lib/dates"
import { Button } from "@/registry/carat/ui/button"
import {
  Calendar,
  type CalendarProps,
  type DateRange,
} from "@/registry/carat/ui/calendar"
import {
  DateField,
  DatePresets,
  useIsWide,
  type DateFieldProps,
  type Preset,
} from "@/registry/carat/ui/date-parts"
import type { PopoverContent } from "@/registry/carat/ui/popover"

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

type DatePickerProps = DateFieldProps &
  CalendarOptions & {
    placeholder?: string
    /** The title of the sheet on phones, and the name of the window. */
    title?: string
    doneLabel?: string
    onOpenChange?: (open: boolean) => void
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

const isSameDay = (a?: Date, b?: Date) =>
  a && b ? dayKey(a) === dayKey(b) : a === b

/**
 * A field that opens a calendar: a small window next to it, and a sheet on
 * phones. With a name, a form gets 2026-12-24, and a range has a slash between
 * its two days.
 */
function DatePicker({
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
  onOpenChange,
  container,
  name,
  disabled,
  ...props
}: DatePickerProps) {
  const isWide = useIsWide()
  const [open, setOpenState] = React.useState(false)
  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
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
    ;(
      onValueChange as ((value: Date | DateRange | null) => void) | undefined
    )?.(next)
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
      ? formatDayRange(format, range.from, range.to)
      : format.format(range.from)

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
      <DateField
        slot="date-picker"
        open={open}
        onOpenChange={setOpen}
        text={text}
        placeholder={placeholder}
        title={title}
        locale={locale}
        container={container}
        disabled={disabled}
        footer={
          mode === "range" &&
          !isWide && (
            <Button type="button" onClick={() => setOpen(false)}>
              {doneLabel}
            </Button>
          )
        }
        {...props}
      >
        <DatePresets<Date | DateRange>
          presets={presets}
          onPick={(next) => {
            change(next)
            setVersion(version + 1)
          }}
        />
        {calendar}
      </DateField>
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
