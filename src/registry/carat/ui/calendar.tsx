"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  addDays,
  addMonths,
  dayKey,
  fromDayKey,
  getWeekStart,
  startOfMonth,
  toDay,
} from "@/registry/carat/lib/dates"
import { Button } from "@/registry/carat/ui/button"

type DateRange = {
  from: Date
  /** Missing until the last day is picked. */
  to?: Date
}

type SingleProps = {
  mode?: "single"
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
}

type RangeProps = {
  mode: "range"
  value?: DateRange | null
  defaultValue?: DateRange | null
  onValueChange?: (value: DateRange | null) => void
}

type CalendarProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "children"
> &
  (SingleProps | RangeProps) & {
    /** The first and the last day that can be picked. */
    min?: Date
    max?: Date
    /** Days in between that can not be picked. */
    isDisabled?: (date: Date) => boolean
    /** The month to show before a day is picked. */
    defaultMonth?: Date
    /** The language of the names, and where the week starts. */
    locale?: string
    /** From 0 for Sunday to 6 for Saturday. Follows the locale by default. */
    weekStartsOn?: number
    previousLabel?: string
    nextLabel?: string
  }

// The server may be in another time zone, or have made the page last week, so
// today is only known in the browser.
const noSubscription = () => () => {}
const getToday = () => dayKey(new Date())
const getServerToday = () => null

const isLatin = /^[\p{Script=Latin}.]+$/u

function getFormats(locale: string) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { calendar: "gregory", ...options })
  const short = format({ weekday: "short" })
  const narrow = format({ weekday: "narrow" })

  return {
    title: format({ month: "long", year: "numeric" }),
    year: format({ year: "numeric" }),
    month: format({ month: "short" }),
    longMonth: format({ month: "long", year: "numeric" }),
    day: format({ dateStyle: "full" }),
    weekday: format({ weekday: "long" }),
    number: new Intl.NumberFormat(locale, { useGrouping: false }),
    // Two letters in Latin scripts, where one would often mean two days.
    shortWeekday: (date: Date) => {
      const name = short.format(date)
      return isLatin.test(name) ? name.slice(0, 2) : narrow.format(date)
    },
  }
}

/** Picks a day, or the first and the last day with mode="range". */
function Calendar({
  className,
  mode = "single",
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDisabled,
  defaultMonth,
  locale = "en-US",
  weekStartsOn = getWeekStart(locale),
  previousLabel = "Previous",
  nextLabel = "Next",
  ...props
}: CalendarProps) {
  const [ownValue, setOwnValue] = React.useState<Date | DateRange | null>(
    defaultValue
  )
  const value = valueProp === undefined ? ownValue : valueProp
  const picked: DateRange | null =
    value instanceof Date ? { from: value, to: value } : value

  const todayKey = React.useSyncExternalStore(
    noSubscription,
    getToday,
    getServerToday
  )
  const [chosenMonth, setChosenMonth] = React.useState<Date | null>(
    defaultMonth ?? picked?.to ?? picked?.from ?? null
  )
  // Today, or the nearest day that is not outside of min and max.
  const startKey =
    todayKey &&
    Math.max(
      Math.min(todayKey, max ? dayKey(max) : Infinity),
      min ? dayKey(min) : -Infinity
    )
  const known = chosenMonth ?? (startKey ? fromDayKey(startKey) : null)
  const month = startOfMonth(known ?? new Date(2000, 0))

  const [showsMonths, setShowsMonths] = React.useState(false)
  // Where the keyboard is, and the day an open range reaches to.
  const [cursor, setCursor] = React.useState<Date | null>(null)
  const [hovered, setHovered] = React.useState<Date | null>(null)
  const gridRef = React.useRef<HTMLTableElement>(null)
  const movesFocusRef = React.useRef(false)
  const titleId = React.useId()
  const formats = React.useMemo(() => getFormats(locale), [locale])

  React.useEffect(() => {
    if (!movesFocusRef.current) return
    movesFocusRef.current = false
    gridRef.current?.querySelector<HTMLElement>("button[tabindex='0']")?.focus()
  }, [cursor])

  const minKey = min ? dayKey(min) : -Infinity
  const maxKey = max ? dayKey(max) : Infinity
  const isOff = (date: Date) =>
    dayKey(date) < minKey ||
    dayKey(date) > maxKey ||
    (isDisabled?.(date) ?? false)

  // While only the first day is picked, the range follows the pointer.
  const open = mode === "range" && picked !== null && !picked.to
  const ends = picked
    ? [picked.from, picked.to ?? (open ? hovered : null) ?? picked.from]
        .map(dayKey)
        .sort((a, b) => a - b)
    : null

  const pick = (date: Date) => {
    if (isOff(date)) return
    setCursor(date)
    if (mode === "single") {
      setOwnValue(date)
      ;(onValueChange as SingleProps["onValueChange"])?.(date)
      return
    }
    const isBack = open && picked && dayKey(date) < dayKey(picked.from)
    const next: DateRange = !open
      ? { from: date }
      : isBack
        ? { from: date, to: toDay(picked.from) }
        : { from: toDay(picked!.from), to: date }
    setOwnValue(next)
    ;(onValueChange as RangeProps["onValueChange"])?.(next)
  }

  const show = (next: Date) => setChosenMonth(startOfMonth(next))
  const step = showsMonths ? 12 : 1
  const canGo = (months: number) => {
    const next = addMonths(month, months)
    const year = next.getFullYear()
    const first = showsMonths ? new Date(year, 0, 1) : next
    const last = showsMonths
      ? new Date(year, 11, 31)
      : addDays(addMonths(next, 1), -1)
    return dayKey(last) >= minKey && dayKey(first) <= maxKey
  }

  const moveTo = (date: Date) => {
    movesFocusRef.current = true
    show(date)
    setCursor(date)
    // An open range follows the keyboard too.
    setHovered(isOff(date) ? null : date)
  }

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const key = (event.target as HTMLElement).dataset.day
    if (!key) return
    const date = fromDayKey(Number(key))
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const weekday = (date.getDay() - weekStartsOn + 7) % 7
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(date, isRtl ? 1 : -1),
      ArrowRight: () => addDays(date, isRtl ? -1 : 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -weekday),
      End: () => addDays(date, 6 - weekday),
      PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
    }
    const next = moves[event.key]?.()
    if (!next) return
    event.preventDefault()
    if (dayKey(next) >= minKey && dayKey(next) <= maxKey) moveTo(next)
  }

  const offset = (month.getDay() - weekStartsOn + 7) % 7
  const dayCount = addDays(addMonths(month, 1), -1).getDate()
  const weeks = Array.from(
    { length: Math.ceil((offset + dayCount) / 7) },
    (_, week) =>
      Array.from({ length: 7 }, (_, day) =>
        addDays(month, week * 7 + day - offset)
      )
  )
  const isInMonth = (date: Date) => date.getMonth() === month.getMonth()

  // The one day that the Tab key reaches.
  const days = weeks.flat().filter(isInMonth)
  const wanted = [
    cursor && dayKey(cursor),
    picked && dayKey(picked.from),
    startKey,
  ]
  const tabDay =
    wanted
      .map((key) => days.find((date) => dayKey(date) === key))
      .find(Boolean) ??
    days.find((date) => !isOff(date)) ??
    days[0]

  return (
    <div
      data-slot="calendar"
      className={cn(
        "flex w-full min-w-0 flex-col gap-1",
        !known && "invisible",
        className
      )}
      {...props}
    >
      <div className="flex h-9 items-center justify-between ps-1">
        <button
          type="button"
          aria-expanded={showsMonths}
          onClick={() => setShowsMonths(!showsMonths)}
          className="relative -ms-1 flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-base/5 font-semibold inset-ring-ring outline-hidden transition-colors duration-150 hover:bg-accent focus-visible:inset-ring-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
        >
          <span id={titleId} aria-live="polite">
            {(showsMonths ? formats.year : formats.title).format(month)}
          </span>
          {!showsMonths && (
            <IconPlaceholder
              hugeicons="ArrowDown01Icon"
              lucide="ChevronDownIcon"
              tabler="IconChevronDown"
              phosphor="CaretDownIcon"
              remixicon="RiArrowDownSLine"
              aria-hidden
              className="size-4 text-muted-foreground"
            />
          )}
        </button>
        <div className="flex gap-3">
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={previousLabel}
            disabled={!canGo(-step)}
            onClick={() => show(addMonths(month, -step))}
          >
            <IconPlaceholder
              hugeicons="ArrowLeft01Icon"
              lucide="ChevronLeftIcon"
              tabler="IconChevronLeft"
              phosphor="CaretLeftIcon"
              remixicon="RiArrowLeftSLine"
              aria-hidden
              className="rtl:-scale-x-100"
            />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={nextLabel}
            disabled={!canGo(step)}
            onClick={() => show(addMonths(month, step))}
          >
            <IconPlaceholder
              hugeicons="ArrowRight01Icon"
              lucide="ChevronRightIcon"
              tabler="IconChevronRight"
              phosphor="CaretRightIcon"
              remixicon="RiArrowRightSLine"
              aria-hidden
              className="rtl:-scale-x-100"
            />
          </Button>
        </div>
      </div>

      {showsMonths ? (
        <div
          role="group"
          aria-labelledby={titleId}
          className="grid grid-cols-3 gap-2 py-2"
        >
          {Array.from({ length: 12 }, (_, index) => {
            const first = new Date(month.getFullYear(), index, 1)
            const last = new Date(month.getFullYear(), index + 1, 0)
            const isShown = index === month.getMonth()
            return (
              <button
                key={index}
                type="button"
                aria-label={formats.longMonth.format(first)}
                aria-pressed={isShown}
                disabled={dayKey(last) < minKey || dayKey(first) > maxKey}
                onClick={() => {
                  setShowsMonths(false)
                  moveTo(
                    fromDayKey(
                      Math.min(Math.max(dayKey(first), minKey), maxKey)
                    )
                  )
                }}
                className={cn(
                  "h-11 cursor-pointer rounded-full text-[15px]/5 font-medium inset-ring-ring outline-hidden transition-colors duration-150 focus-visible:inset-ring-2 disabled:pointer-events-none disabled:opacity-40",
                  isShown
                    ? "bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:inset-ring-0"
                    : "hover:bg-accent"
                )}
              >
                {formats.month.format(first)}
              </button>
            )
          })}
        </div>
      ) : (
        <table
          ref={gridRef}
          role="grid"
          aria-labelledby={titleId}
          aria-multiselectable={mode === "range" || undefined}
          onKeyDown={onGridKeyDown}
          onPointerLeave={() => setHovered(null)}
          className="w-full table-fixed border-collapse text-center"
        >
          <thead>
            <tr>
              {weeks[0].map((date) => (
                <th
                  key={date.getDay()}
                  scope="col"
                  abbr={formats.weekday.format(date)}
                  className="h-7 p-0 text-xs/4 font-medium text-muted-foreground"
                >
                  {formats.shortWeekday(date)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={dayKey(week[0])}>
                {week.map((date) => {
                  const key = dayKey(date)
                  if (!isInMonth(date))
                    return (
                      <td
                        key={key}
                        className="h-11.5 p-0 text-[15px]/5 font-medium text-muted-foreground opacity-40"
                      >
                        <span aria-hidden>
                          {formats.number.format(date.getDate())}
                        </span>
                      </td>
                    )

                  const isFirst = ends?.[0] === key
                  const isLast = ends?.[1] === key
                  const isWithin =
                    ends !== null && key > ends[0] && key < ends[1]
                  const isPicked =
                    (picked && dayKey(picked.from) === key) ||
                    (picked?.to && dayKey(picked.to) === key)
                  const isBand = isWithin || isFirst !== isLast

                  return (
                    <td
                      key={key}
                      aria-selected={!!isPicked || (isWithin && !open)}
                      className="relative h-11.5 p-0"
                    >
                      {isBand && (
                        <span
                          aria-hidden
                          className={cn(
                            "pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
                            isFirst &&
                              "start-[calc(50%-1.25rem)] rounded-s-full",
                            isLast && "end-[calc(50%-1.25rem)] rounded-e-full",
                            // The ends of a week, and of the month.
                            (date.getDay() === weekStartsOn ||
                              date.getDate() === 1) &&
                              "rounded-s-full",
                            (date.getDay() === (weekStartsOn + 6) % 7 ||
                              date.getDate() === dayCount) &&
                              "rounded-e-full"
                          )}
                        />
                      )}
                      <button
                        type="button"
                        data-day={key}
                        tabIndex={date === tabDay ? 0 : -1}
                        aria-label={formats.day.format(date)}
                        aria-current={key === todayKey ? "date" : undefined}
                        aria-disabled={isOff(date) || undefined}
                        onClick={() => pick(date)}
                        onPointerEnter={(event) => {
                          if (open && event.pointerType !== "touch")
                            setHovered(isOff(date) ? null : date)
                        }}
                        className={cn(
                          "relative mx-auto flex size-10 max-w-full cursor-pointer items-center justify-center rounded-full text-[15px]/5 font-medium tabular-nums outline-hidden transition-colors duration-150",
                          "after:absolute after:-inset-x-0.5 after:-inset-y-[3px]",
                          "aria-disabled:cursor-default aria-disabled:opacity-40",
                          isPicked
                            ? "bg-primary text-primary-foreground outline-offset-2 outline-ring focus-visible:outline-2"
                            : [
                                "inset-ring-ring focus-visible:inset-ring-2",
                                isBand
                                  ? "text-[color:var(--primary-tint-foreground,var(--primary))]"
                                  : "not-aria-disabled:hover:bg-accent",
                                key === todayKey &&
                                  "font-bold text-[color:var(--link,var(--primary))]",
                              ]
                        )}
                      >
                        {formats.number.format(date.getDate())}
                        {key === todayKey && (
                          <span
                            aria-hidden
                            className="absolute bottom-1 size-1 rounded-full bg-current"
                          />
                        )}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export { Calendar, type CalendarProps, type DateRange }
