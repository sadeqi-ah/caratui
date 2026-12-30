"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  formatDayRange,
  fromIsoDay,
  toIsoDay,
} from "@/registry/carat/lib/dates"
import { Button, buttonVariants } from "@/registry/carat/ui/button"
import { Calendar, type DateRange } from "@/registry/carat/ui/calendar"
import { Checkbox } from "@/registry/carat/ui/checkbox"
import {
  DatePresets,
  focusDay,
  getDirection,
  type Preset,
} from "@/registry/carat/ui/date-parts"
import { DatePicker } from "@/registry/carat/ui/date-picker"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/carat/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "@/registry/carat/ui/toggle-group"

type FilterName = { id: string; label: string }

type DataTableOptionsFilter<Row> = FilterName & {
  type?: "options"
  options: { value: string; label: string }[]
  /** Does this row belong to the option? Not used when your server filters. */
  test?: (row: Row, option: string) => boolean
  /** One option at a time, such as for dates. */
  single?: boolean
}

/** Two days, which the query has as ["2026-12-01", "2026-12-14"]. */
type DataTableDateFilter<Row> = FilterName & {
  type: "date-range"
  /** The day of a row. Not used when your server filters. */
  value?: (row: Row) => Date | null | undefined
  /** Buttons above the calendar, such as "Last 7 days". */
  presets?: Preset<DateRange>[]
  min?: Date
  max?: Date
}

/** Its state is yours, so the query does not have it. */
type DataTableCustomFilter<Row> = FilterName & {
  type: "custom"
  /** What it keeps, such as "2 conditions". The filter is on while it has one. */
  summary?: string
  /** Changes when the filter does. Then the table goes back to page 1. The summary by default. */
  value?: string
  /** Shows the cross, and is also called by "Clear filters". */
  onClear?: () => void
  /** Does the filter keep this row? Not used when your server filters. */
  test?: (row: Row) => boolean
  /** The content of a small window, and of a part of the sheet on phones. */
  render?: (close: () => void) => React.ReactNode
  /** Opens something of your own instead, such as a dialog. */
  onOpen?: () => void
}

type DataTableFilter<Row> =
  | DataTableOptionsFilter<Row>
  | DataTableDateFilter<Row>
  | DataTableCustomFilter<Row>

type Labels = {
  clearFilter: (filter: string) => string
  pickDates: string
  done: string
  previousMonth: string
  nextMonth: string
}

type FilterProps<Row> = {
  filter: DataTableFilter<Row>
  /** What the query has for it. */
  picked: string[]
  onChange: (options: string[]) => void
  labels: Labels
  locale: string
  container?: React.ComponentProps<typeof DropdownMenuContent>["container"]
}

const tint =
  "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]"

const pillClasses = cn(
  buttonVariants({ variant: "secondary", size: "sm" }),
  "gap-1 ps-3 pe-2 [&_svg:not([class*='size-'])]:text-muted-foreground"
)

const ChevronGlyph = () => (
  <IconPlaceholder
    hugeicons="ArrowDown01Icon"
    lucide="ChevronDownIcon"
    tabler="IconChevronDown"
    phosphor="CaretDownIcon"
    remixicon="RiArrowDownSLine"
    aria-hidden
  />
)

const CloseGlyph = () => (
  <IconPlaceholder
    hugeicons="Cancel01Icon"
    lucide="XIcon"
    tabler="IconX"
    phosphor="XIcon"
    remixicon="RiCloseLine"
    aria-hidden
  />
)

const isFilterOn = <Row,>(filter: DataTableFilter<Row>, picked?: string[]) =>
  filter.type === "custom" ? Boolean(filter.summary) : Boolean(picked?.length)

/** Whether a filter keeps a row, for a table that has all rows itself. */
function keepsRow<Row>(
  filter: DataTableFilter<Row>,
  picked: string[] | undefined,
  row: Row
) {
  if (!isFilterOn(filter, picked)) return true
  if (filter.type === "custom") return filter.test?.(row) ?? true
  if (filter.type === "date-range") {
    if (!filter.value) return true
    const date = filter.value(row)
    if (!date) return false
    // Days written like this have the same order as text.
    const day = toIsoDay(date)
    return day >= picked![0] && day <= (picked![1] ?? picked![0])
  }
  return picked!.some((option) => filter.test?.(row, option) ?? true)
}

/** Such as "1–14 Dec". The year is only there when it is another one. */
function formatDays([first, last]: string[], locale: string) {
  const from = fromIsoDay(first)
  const to = fromIsoDay(last) ?? from
  if (!from || !to) return ""
  const year = new Date().getFullYear()
  const isThisYear = from.getFullYear() === year && to.getFullYear() === year
  const format = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    day: "numeric",
    month: "short",
    year: isThisYear ? undefined : "numeric",
  })
  return first === last ? format.format(from) : formatDayRange(format, from, to)
}

function getSummary<Row>(
  filter: DataTableFilter<Row>,
  picked: string[],
  locale: string
) {
  if (filter.type === "custom") return filter.summary
  if (filter.type === "date-range") return formatDays(picked, locale)
  return picked.length === 1
    ? filter.options.find((option) => option.value === picked[0])?.label
    : new Intl.NumberFormat(locale).format(picked.length)
}

/** Reports the days when both are known, and until then keeps the first one. */
function useDays(picked: string[], onChange: (days: string[]) => void) {
  const [first, setFirst] = React.useState<DateRange | null>(null)
  const from = fromIsoDay(picked[0])
  const to = fromIsoDay(picked[1]) ?? from
  const change = (next: DateRange | null) => {
    setFirst(next && !next.to ? next : null)
    if (!next) onChange([])
    else if (next.to) onChange([toIsoDay(next.from), toIsoDay(next.to)])
  }
  return {
    range: first ?? (from && to ? { from, to } : null),
    change,
    forget: () => setFirst(null),
    /** One day alone is a range too. */
    finish: () => first && change({ from: first.from, to: first.from }),
  }
}

/** Stays open, so people can check more than one. */
function CheckRow({
  checked,
  onCheckedChange,
  children,
  ...props
}: Omit<React.ComponentProps<typeof DropdownMenuItem>, "onSelect"> & {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <DropdownMenuItem
      role="menuitemcheckbox"
      aria-checked={checked}
      onSelect={(event) => {
        event.preventDefault()
        onCheckedChange(!checked)
      }}
      {...props}
    >
      <Checkbox
        checked={checked}
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none"
      />
      {children}
    </DropdownMenuItem>
  )
}

/** A filter above the table. It says what it keeps, and has a cross when on. */
function FilterPill<Row>(props: FilterProps<Row>) {
  const { filter, picked, onChange, labels, locale, container } = props
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const isOn = isFilterOn(filter, picked)
  const clear = filter.type === "custom" ? filter.onClear : () => onChange([])
  const canClear = isOn && Boolean(clear)

  const trigger = {
    ref: triggerRef,
    type: "button" as const,
    className: cn(
      pillClasses,
      isOn && [
        tint,
        canClear ? "pe-8" : "pe-3",
        "text-[color:var(--primary-tint-foreground,var(--primary))] hover:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_26%,transparent))]",
      ]
    ),
    children: (
      <>
        {isOn
          ? `${filter.label}: ${getSummary(filter, picked, locale)}`
          : filter.label}
        {!isOn && <ChevronGlyph />}
      </>
    ),
  }

  return (
    <div data-slot="data-table-filter" className="relative flex">
      {filter.type === "date-range" ? (
        <DaysPopover {...props} filter={filter} trigger={trigger} />
      ) : filter.type === "custom" ? (
        filter.render ? (
          <CustomPopover {...props} filter={filter} trigger={trigger} />
        ) : (
          <button aria-haspopup="dialog" onClick={filter.onOpen} {...trigger} />
        )
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger {...trigger} />
          <DropdownMenuContent container={container}>
            {filter.single ? (
              <DropdownMenuRadioGroup
                value={picked[0] ?? ""}
                onValueChange={(option) => onChange([option])}
              >
                {filter.options.map((option) => (
                  <DropdownMenuRadioItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            ) : (
              filter.options.map((option) => (
                <CheckRow
                  key={option.value}
                  checked={picked.includes(option.value)}
                  onCheckedChange={(checked) =>
                    onChange(
                      checked
                        ? [...picked, option.value]
                        : picked.filter((value) => value !== option.value)
                    )
                  }
                >
                  {option.label}
                </CheckRow>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {canClear && (
        <button
          type="button"
          aria-label={labels.clearFilter(filter.label)}
          onClick={() => {
            clear?.()
            triggerRef.current?.focus()
          }}
          className="absolute end-1 top-1 flex size-6 cursor-pointer items-center justify-center rounded-full text-[color:var(--primary-tint-foreground,var(--primary))] outline-ring transition-opacity duration-150 hover:opacity-70 focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-end-2 pointer-coarse:after:start-0 [&_svg]:size-4"
        >
          <CloseGlyph />
        </button>
      )}
    </div>
  )
}

type PopoverFilterProps<Row, Filter> = Omit<FilterProps<Row>, "filter"> & {
  filter: Filter
  trigger: React.ComponentProps<"button">
}

function DaysPopover<Row>({
  filter,
  picked,
  onChange,
  trigger,
  labels,
  locale,
  container,
}: PopoverFilterProps<Row, DataTableDateFilter<Row>>) {
  const [open, setOpen] = React.useState(false)
  const [dir, setDir] = React.useState<"ltr" | "rtl">()
  const days = useDays(picked, onChange)
  const change = (next: DateRange | null) => {
    days.change(next)
    if (next?.to) setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) days.finish()
        setOpen(next)
      }}
    >
      <PopoverTrigger
        {...trigger}
        onClick={(event) => setDir(getDirection(event.currentTarget))}
      />
      <PopoverContent
        dir={dir}
        lang={locale}
        align="start"
        aria-label={filter.label}
        container={container}
        onOpenAutoFocus={focusDay}
        // Escape takes nothing.
        onEscapeKeyDown={(event) => {
          event.preventDefault()
          days.forget()
          setOpen(false)
        }}
        className="w-85.5 gap-2 p-3"
      >
        <DatePresets presets={filter.presets} onPick={change} />
        <Calendar
          mode="range"
          value={days.range}
          onValueChange={change}
          min={filter.min}
          max={filter.max}
          locale={locale}
          previousLabel={labels.previousMonth}
          nextLabel={labels.nextMonth}
        />
      </PopoverContent>
    </Popover>
  )
}

function CustomPopover<Row>({
  filter,
  trigger,
  container,
}: PopoverFilterProps<Row, DataTableCustomFilter<Row>>) {
  const [open, setOpen] = React.useState(false)
  const [dir, setDir] = React.useState<"ltr" | "rtl">()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        {...trigger}
        onClick={(event) => setDir(getDirection(event.currentTarget))}
      />
      <PopoverContent
        dir={dir}
        align="start"
        aria-label={filter.label}
        container={container}
        className="w-85.5"
      >
        {filter.render?.(() => setOpen(false))}
      </PopoverContent>
    </Popover>
  )
}

/** The same filter as a part of the sheet on phones. */
function FilterSection<Row>({
  filter,
  picked,
  onChange,
  onClose,
  labels,
  locale,
  container,
}: FilterProps<Row> & { onClose: () => void }) {
  const days = useDays(picked, onChange)

  if (filter.type === "date-range")
    return (
      <SheetSection label={filter.label}>
        <WithClear
          label={labels.clearFilter(filter.label)}
          onClear={picked.length > 0 ? () => days.change(null) : undefined}
        >
          <DatePicker
            mode="range"
            aria-label={`${filter.label}: ${picked.length > 0 ? formatDays(picked, locale) : labels.pickDates}`}
            placeholder={labels.pickDates}
            title={filter.label}
            doneLabel={labels.done}
            value={days.range}
            onValueChange={days.change}
            onOpenChange={(open) => !open && days.finish()}
            presets={filter.presets}
            min={filter.min}
            max={filter.max}
            locale={locale}
            previousLabel={labels.previousMonth}
            nextLabel={labels.nextMonth}
            container={container}
          />
        </WithClear>
      </SheetSection>
    )

  if (filter.type === "custom")
    return (
      <SheetSection label={filter.label}>
        {filter.render ? (
          <div role="group" aria-label={filter.label}>
            {filter.render(onClose)}
          </div>
        ) : (
          <WithClear
            label={labels.clearFilter(filter.label)}
            onClear={filter.summary ? filter.onClear : undefined}
          >
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={filter.onOpen}
              className={cn(
                pillClasses,
                filter.summary && [
                  tint,
                  "text-[color:var(--primary-tint-foreground,var(--primary))]",
                ]
              )}
            >
              {filter.summary ?? filter.label}
              <ChevronGlyph />
            </button>
          </WithClear>
        )}
      </SheetSection>
    )

  const options = filter.options.map((option) => (
    <ToggleGroupItem key={option.value} value={option.value}>
      {option.label}
    </ToggleGroupItem>
  ))
  return (
    <SheetSection label={filter.label}>
      {filter.single ? (
        <ToggleGroup
          type="single"
          size="sm"
          aria-label={filter.label}
          value={picked[0] ?? ""}
          onValueChange={(option) => onChange(option ? [option] : [])}
        >
          {options}
        </ToggleGroup>
      ) : (
        <ToggleGroup
          type="multiple"
          size="sm"
          aria-label={filter.label}
          value={picked}
          onValueChange={onChange}
        >
          {options}
        </ToggleGroup>
      )}
    </SheetSection>
  )
}

function WithClear({
  label,
  onClear,
  children,
}: {
  label: string
  onClear?: () => void
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-2">
      {children}
      {onClear && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={label}
          onClick={onClear}
        >
          <CloseGlyph />
        </Button>
      )}
    </div>
  )
}

function SheetSection({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <span
        aria-hidden
        className="text-[13px]/[18px] font-bold text-muted-foreground"
      >
        {label}
      </span>
      {children}
    </div>
  )
}

export {
  CheckRow,
  ChevronGlyph,
  CloseGlyph,
  FilterPill,
  FilterSection,
  isFilterOn,
  keepsRow,
  pillClasses,
  SheetSection,
  tint,
  type DataTableCustomFilter,
  type DataTableDateFilter,
  type DataTableFilter,
  type DataTableOptionsFilter,
}
