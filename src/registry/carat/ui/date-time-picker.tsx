"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { dayKey, toDay, toIsoMoment } from "@/registry/carat/lib/dates"
import { latinDigits } from "@/registry/carat/lib/digits"
import { Button } from "@/registry/carat/ui/button"
import { Calendar, type CalendarProps } from "@/registry/carat/ui/calendar"
import {
  DateField,
  DatePresets,
  type DateFieldProps,
  type Preset,
} from "@/registry/carat/ui/date-parts"
import { inputFill } from "@/registry/carat/ui/input"
import type { PopoverContent } from "@/registry/carat/ui/popover"

const defaultLabels = {
  time: "Time",
  hour: "Hour",
  minute: "Minute",
  period: "Half of the day",
  clear: "Clear",
  done: "Done",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  tooEarly: "Too early",
  tooLate: "Too late",
  /** Such as in the night when summer time starts. */
  skipped: "The clock skips this hour",
  notAllowed: "Not allowed",
}

type DateTimePickerLabels = typeof defaultLabels

type DateTimePickerProps = DateFieldProps &
  Pick<
    CalendarProps,
    "isDisabled" | "defaultMonth" | "locale" | "weekStartsOn"
  > & {
    /** A local time, to the minute. */
    value?: Date | null
    defaultValue?: Date | null
    onValueChange?: (value: Date | null) => void
    /** Buttons above the calendar, such as "Now" and "Tonight". */
    presets?: Preset<Date>[]
    /** The first and the last minute that can be picked. */
    min?: Date
    max?: Date
    /** How far the arrow keys go. People can still type any minute. */
    minuteStep?: number
    /** Follows the locale by default. */
    hourCycle?: "h12" | "h23"
    /** Such as "Tehran, GMT+3:30". The time zone of the browser by default. */
    timeZoneLabel?: string
    /** Shows a button that empties it. */
    clearable?: boolean
    placeholder?: string
    /** The title of the sheet on phones, and the name of the window. */
    title?: string
    labels?: Partial<DateTimePickerLabels>
    /** Where the window renders. The end of the body by default. */
    container?: React.ComponentProps<typeof PopoverContent>["container"]
  }

/** What is in the window. It only becomes a value when all of it is right. */
type Draft = { day: Date | null; hour: number | null; minute: number | null }

type Problem = "tooEarly" | "tooLate" | "skipped" | "notAllowed"

const toDraft = (value: Date | null): Draft => ({
  day: value && toDay(value),
  hour: value && value.getHours(),
  minute: value && value.getMinutes(),
})

const at = (day: Date, hour: number, minute: number) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute)

const toMinute = (date: Date) => Math.floor(date.getTime() / 60000)

const noSubscription = () => () => {}

/**
 * A field for a day and a time: a calendar with two boxes under it, in a small
 * window, or in a sheet on phones. It closes with Done. With a name, a form gets
 * 2026-12-14T18:30:00+03:30, which no server can read as another moment.
 */
function DateTimePicker({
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
  minuteStep = 1,
  hourCycle,
  timeZoneLabel,
  clearable = true,
  placeholder = "Pick a day and time",
  title = placeholder,
  labels: ownLabels,
  container,
  name,
  disabled,
  ...props
}: DateTimePickerProps) {
  const labels = { ...defaultLabels, ...ownLabels }
  const [open, setOpen] = React.useState(false)
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = valueProp === undefined ? ownValue : valueProp
  // Only there while it differs from the value.
  const [draft, setDraft] = React.useState<Draft | null>(null)
  const { day, hour, minute } = draft ?? toDraft(value)
  // Shows the month of a preset, which may not be the one in view.
  const [version, setVersion] = React.useState(0)
  const hourRef = React.useRef<HTMLInputElement>(null)
  const minuteRef = React.useRef<HTMLInputElement>(null)
  const periodRef = React.useRef<HTMLButtonElement>(null)
  const calendarRef = React.useRef<HTMLDivElement>(null)
  const hintId = React.useId()
  // The server may be in another time zone, and would write another time.
  const isInBrowser = React.useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )

  const cycle = hourCycle ?? getHourCycle(locale)
  const isHalf = cycle === "h12"
  const [wantsPm, setWantsPm] = React.useState(false)
  const isPm = hour === null ? wantsPm : hour >= 12

  const findProblem = ({ day, hour, minute }: Draft): Problem | null => {
    if (hour !== null && hour > 23) return "notAllowed"
    if (!day) return null
    if (isDisabled?.(day)) return "notAllowed"
    if (hour === null || minute === null) return null
    const date = at(day, hour, minute)
    // A time that the clock skips becomes another one.
    if (date.getHours() !== hour || date.getMinutes() !== minute)
      return "skipped"
    if (min && toMinute(date) < toMinute(min)) return "tooEarly"
    if (max && toMinute(date) > toMinute(max)) return "tooLate"
    return null
  }
  const problem = findProblem({ day, hour, minute })

  const report = (next: Date | null) => {
    setDraft(null)
    if (next && value && toMinute(next) === toMinute(value)) return
    setOwnValue(next)
    onValueChange?.(next)
  }

  /** Says whether it was a whole and allowed moment. */
  const apply = (change: Partial<Draft>) => {
    const next = { day, hour, minute, ...change }
    if (
      !next.day ||
      next.hour === null ||
      next.minute === null ||
      findProblem(next)
    ) {
      setDraft(next)
      return false
    }
    report(at(next.day, next.hour, next.minute))
    return true
  }

  // Noon, or on this day the next full hour, moved to what is allowed.
  const suggestTime = (day: Date) => {
    const now = new Date()
    const isToday = dayKey(day) === dayKey(now)
    const wanted = isToday
      ? at(day, Math.min(now.getHours() + 1, 23), 0)
      : at(day, 12, 0)
    let time = toMinute(wanted)
    if (min && time < toMinute(min)) {
      const step = Math.max(1, minuteStep)
      const hourLater = at(day, min.getHours() + 1, 0)
      const start = at(
        day,
        min.getHours(),
        Math.ceil(min.getMinutes() / step) * step
      )
      time = [hourLater, start]
        .filter((date) => dayKey(date) === dayKey(day))
        .map(toMinute)
        .concat(toMinute(min))
        .find((time) => !max || time <= toMinute(max))!
    }
    if (max && time > toMinute(max)) time = toMinute(max)
    return new Date(time * 60000)
  }

  const pickDay = (next: Date) => {
    if (hour !== null && minute !== null) return apply({ day: next })
    const time = suggestTime(next)
    // What was typed already stays.
    apply({
      day: next,
      hour: hour ?? time.getHours(),
      minute: minute ?? (hour === null ? time.getMinutes() : 0),
    })
  }

  const setHour = (typed: number) => {
    // 18 is clear in a language that says 6 PM, too.
    const isShort = isHalf && typed >= 1 && typed <= 12
    return apply({
      hour: isShort ? (typed % 12) + (isPm ? 12 : 0) : typed,
    })
  }

  const stepHour = (by: 1 | -1) => {
    if (hour === null || hour > 23)
      return void apply({ hour: suggestTime(day ?? new Date()).getHours() })
    let next = (hour + by + 24) % 24
    const isSkipped = day && at(day, next, minute ?? 0).getHours() !== next
    if (isSkipped) next = (next + by + 24) % 24
    apply({ hour: next })
  }

  const stepMinute = (by: 1 | -1) => {
    if (minute === null) return void apply({ minute: 0 })
    const steps = minute / minuteStep
    const next =
      (by > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * minuteStep
    apply({
      minute:
        next > 59
          ? 0
          : next < 0
            ? Math.floor(59 / minuteStep) * minuteStep
            : next,
    })
  }

  const setPeriod = (pm: boolean) => {
    setWantsPm(pm)
    if (hour !== null && hour <= 23)
      apply({ hour: (hour % 12) + (pm ? 12 : 0) })
  }

  const change = (next: boolean) => {
    // What is not a value is forgotten.
    if (!next) setDraft(null)
    setOpen(next)
  }

  const finish = (isRight = !problem) => {
    const isStarted = draft && (draft.day || draft.hour !== null)
    if (isRight && !isStarted) return change(false)
    if (day) return hourRef.current?.focus()
    calendarRef.current
      ?.querySelector<HTMLElement>("[data-day][tabindex='0']")
      ?.focus()
  }

  const text = value
    ? new Intl.DateTimeFormat(locale, {
        calendar: "gregory",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: isHalf ? "numeric" : "2-digit",
        minute: "2-digit",
        hourCycle: cycle,
      }).format(value)
    : ""

  const box = {
    locale,
    isInvalid: problem !== null,
    describedBy: hintId,
    className: isHalf && "w-14",
  }
  const buttonSize = "sm:h-10 sm:px-5 sm:text-[15px]"

  return (
    <>
      <DateField
        slot="date-time-picker"
        open={open}
        onOpenChange={change}
        text={isInBrowser ? text : ""}
        placeholder={value && !isInBrowser ? "\u00a0" : placeholder}
        title={title}
        locale={locale}
        container={container}
        disabled={disabled}
        controls={
          <div
            role="group"
            aria-label={labels.time}
            className="flex items-center gap-1.5 border-t border-border ps-2 pt-3"
          >
            <div className="me-auto flex min-w-0 flex-col">
              <span aria-hidden className="text-[15px]/5 font-bold">
                {labels.time}
              </span>
              <span
                id={hintId}
                role="status"
                className={cn(
                  "text-xs/4 font-semibold text-balance",
                  problem
                    ? "text-[color:var(--danger,var(--destructive))]"
                    : "text-muted-foreground"
                )}
              >
                {problem
                  ? labels[problem]
                  : (timeZoneLabel ?? getTimeZone(locale, value ?? day))}
              </span>
            </div>
            {/* The hour is before the minute in every language. */}
            <div dir="ltr" className="flex shrink-0 items-center gap-1.5">
              <TimeBox
                ref={hourRef}
                label={labels.hour}
                value={
                  isHalf && hour !== null && hour <= 23 ? hour % 12 || 12 : hour
                }
                min={isHalf ? 1 : 0}
                max={isHalf ? 12 : 23}
                highestStart={2}
                onType={setHour}
                onStep={stepHour}
                onNext={() => minuteRef.current?.focus()}
                onFinish={finish}
                {...box}
              />
              <span
                aria-hidden
                className="text-xl/7 font-extrabold text-muted-foreground"
              >
                :
              </span>
              <TimeBox
                ref={minuteRef}
                label={labels.minute}
                value={minute}
                min={0}
                max={59}
                highestStart={5}
                onType={(minute) => apply({ minute })}
                onStep={stepMinute}
                onPrevious={() => hourRef.current?.focus()}
                onNext={() => periodRef.current?.focus()}
                onFinish={finish}
                {...box}
              />
            </div>
            {isHalf && (
              <button
                ref={periodRef}
                type="button"
                aria-label={`${labels.period}: ${getPeriod(locale, isPm)}`}
                onClick={() => setPeriod(!isPm)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                    event.preventDefault()
                    setPeriod(!isPm)
                  }
                  if (event.key === "Backspace") minuteRef.current?.focus()
                  if (/^[ap]$/i.test(event.key))
                    setPeriod(event.key.toLowerCase() === "p")
                }}
                className={cn(
                  "h-11 min-w-12 shrink-0 cursor-pointer rounded-[min(var(--radius-field,14px),14px)] px-2 text-[15px]/5 font-bold outline-hidden inset-ring-ring select-none focus-visible:inset-ring-2",
                  inputFill
                )}
              >
                {getPeriod(locale, isPm)}
              </button>
            )}
          </div>
        }
        footer={
          <>
            {clearable && (
              <Button
                type="button"
                variant="ghost"
                // Not disabled, which would lose the focus after a press.
                aria-disabled={(!value && !draft) || undefined}
                onClick={() => {
                  setDraft(null)
                  if (value) report(null)
                }}
                className={cn(
                  buttonSize,
                  "text-[color:var(--link,var(--primary))] hover:text-[color:var(--link,var(--primary))]"
                )}
              >
                {labels.clear}
              </Button>
            )}
            <Button
              type="button"
              onClick={() => finish()}
              className={cn(buttonSize, "ms-auto")}
            >
              {labels.done}
            </Button>
          </>
        }
        {...props}
      >
        <DatePresets
          presets={presets}
          onPick={(next) => {
            apply(toDraft(next))
            setVersion(version + 1)
          }}
        />
        <Calendar
          key={version}
          ref={calendarRef}
          value={day}
          onValueChange={(next) => next && pickDay(next)}
          min={min}
          max={max}
          isDisabled={isDisabled}
          defaultMonth={day ? undefined : defaultMonth}
          locale={locale}
          weekStartsOn={weekStartsOn}
          previousLabel={labels.previousMonth}
          nextLabel={labels.nextMonth}
        />
      </DateField>
      {name && (
        <input
          type="hidden"
          name={name}
          disabled={disabled}
          value={value && isInBrowser ? toIsoMoment(value) : ""}
        />
      )}
    </>
  )
}

/** Two digits to type in, or to change with the arrow keys. */
function TimeBox({
  ref,
  className,
  label,
  value,
  min,
  max,
  highestStart,
  locale,
  isInvalid,
  describedBy,
  onType,
  onStep,
  onPrevious,
  onNext,
  onFinish,
}: {
  ref: React.RefObject<HTMLInputElement | null>
  className?: string | false
  label: string
  value: number | null
  min: number
  max: number
  /** The highest first digit that can still get a second one. */
  highestStart: number
  locale: string
  isInvalid: boolean
  describedBy: string
  /** Gets a finished number, and says whether the whole time is right. */
  onType: (value: number) => boolean
  onStep: (by: 1 | -1) => void
  onPrevious?: () => void
  onNext?: () => void
  onFinish: (isRight?: boolean) => void
}) {
  // One digit that waits for a second one. The ref is for the events that come
  // before the next render, such as when the focus moves on.
  const [typing, setTyping] = React.useState<string | null>(null)
  const typed = React.useRef<string | null>(null)
  const setTyped = (text: string | null) => {
    typed.current = text
    setTyping(text)
  }
  const digits = new Intl.NumberFormat(locale, { useGrouping: false })
  const twoDigits = new Intl.NumberFormat(locale, {
    useGrouping: false,
    minimumIntegerDigits: 2,
  })

  const commit = () => {
    const text = typed.current
    setTyped(null)
    return text ? onType(Number(text)) : undefined
  }

  // The next digit takes the place of what is there.
  React.useLayoutEffect(() => {
    if (typing === null && document.activeElement === ref.current)
      ref.current?.select()
  }, [typing, value, ref])

  return (
    <input
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      role="spinbutton"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value ?? undefined}
      aria-valuetext={value === null ? "" : twoDigits.format(value)}
      aria-invalid={isInvalid || undefined}
      aria-describedby={describedBy}
      placeholder="––"
      value={
        typing !== null
          ? typing && digits.format(Number(typing))
          : value === null
            ? ""
            : twoDigits.format(value)
      }
      onFocus={(event) => event.currentTarget.select()}
      onClick={(event) => {
        if (typing === null) event.currentTarget.select()
      }}
      onBlur={commit}
      onChange={(event) => {
        const text = latinDigits(event.target.value).replace(/\D/g, "")
        const next = text.slice(0, 2)
        setTyped(next)
        const isFull = next.length === 2 || Number(next || 0) > highestStart
        if (!isFull) return
        commit()
        // A number that does not exist, such as 25, waits to be typed again.
        if (Number(next) < 24 || !onNext || onPrevious) onNext?.()
      }}
      onKeyDown={(event) => {
        const moves: Record<string, (() => void) | undefined> = {
          ArrowUp: () => onStep(1),
          ArrowDown: () => onStep(-1),
          ArrowLeft: onPrevious,
          ArrowRight: onNext,
          ":": onNext,
          Enter: () => onFinish(commit()),
          Backspace: event.currentTarget.value ? undefined : onPrevious,
        }
        const move = moves[event.key]
        if (!move) return
        event.preventDefault()
        // What was typed until now counts.
        if (event.key.startsWith("Arrow") && typed.current) commit()
        else move()
      }}
      className={cn(
        "h-11 w-16 min-w-0 rounded-[min(var(--radius-field,14px),14px)] text-center text-xl/7 font-extrabold tabular-nums caret-primary",
        "inset-ring-ring outline-hidden transition-shadow duration-150 ease-linear selection:bg-transparent placeholder:text-muted-foreground focus:inset-ring-2",
        "aria-invalid:inset-ring-[color:var(--danger,var(--destructive))] not-focus:aria-invalid:inset-ring",
        inputFill,
        className
      )}
    />
  )
}

function getHourCycle(locale: string): "h12" | "h23" {
  const { hourCycle } = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
  }).resolvedOptions()
  return hourCycle === "h11" || hourCycle === "h12" ? "h12" : "h23"
}

/** Such as "PM", in the language of the locale. */
const getPeriod = (locale: string, isPm: boolean) =>
  new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle: "h12" })
    .formatToParts(new Date(2000, 0, 1, isPm ? 18 : 6))
    .find(({ type }) => type === "dayPeriod")?.value ?? (isPm ? "PM" : "AM")

/** Such as "Tehran, GMT+3:30". The offset is the one of that day. */
function getTimeZone(locale: string, date: Date | null) {
  const read = (timeZoneName: "shortOffset" | "longGeneric") =>
    new Intl.DateTimeFormat(locale, { timeZoneName })
      .formatToParts(date ?? new Date())
      .find(({ type }) => type === "timeZoneName")?.value ?? ""
  const offset = read("shortOffset")
  const { timeZone } = new Intl.DateTimeFormat().resolvedOptions()
  // Browsers know the cities in English only, so others get the name of the time.
  const place = locale.startsWith("en")
    ? timeZone.includes("/") && timeZone.split("/").at(-1)?.replace(/_/g, " ")
    : read("longGeneric")
  return place && place !== offset
    ? new Intl.ListFormat(locale, { type: "unit" }).format([place, offset])
    : offset
}

export { DateTimePicker, type DateTimePickerLabels, type DateTimePickerProps }
