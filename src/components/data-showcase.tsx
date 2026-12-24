"use client"

import * as React from "react"

import {
  ArrowDown,
  ArrowUp,
  Bell,
  Globe,
  Lock,
  Moon,
  Swap,
  Wallet,
} from "@/components/example-icons"
import { Example, ExampleSection } from "@/components/example-section"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import { Calendar, type DateRange } from "@/registry/carat/ui/calendar"
import { Card } from "@/registry/carat/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselControls,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/carat/ui/carousel"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandEmptyTitle,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/registry/carat/ui/command"
import { DatePicker } from "@/registry/carat/ui/date-picker"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/carat/ui/table"

export function DataShowcase() {
  return (
    <ExampleSection title="Carousel, Calendar, Table, Command">
      {(container) => (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Example title="Carousel: the next one peeks">
            <Slides className="basis-5/6" />
          </Example>
          <Example title="From right to left, one at a time">
            <div dir="rtl" lang="fa">
              <Slides fa />
            </div>
          </Example>
          <Example title="Date fields">
            <Dates container={container} />
          </Example>
          <Example title="A range">
            <RangeCalendar />
          </Example>
          <Example title="Table" className="lg:col-span-2">
            <Tokens />
          </Example>
          <Example title="Command">
            <Command className="shadow-[0_0_20px_var(--popover-shadow)]">
              <Commands />
            </Command>
          </Example>
          <Example title="In a window">
            <CommandWindow container={container} />
          </Example>
        </div>
      )}
    </ExampleSection>
  )
}

const slides = [
  { title: "Earn on your Gram", fa: "روی گرم سود بگیرید", text: "Up to 4.2% a year", icon: <Wallet /> },
  { title: "Swap", fa: "تبدیل", text: "From 0.3% fee", icon: <Swap /> },
  { title: "Your keys", fa: "کلیدهای شما", text: "Only you can spend", icon: <Lock /> },
  { title: "Any address", fa: "هر نشانی", text: "Look up what it holds", icon: <Globe /> },
]

function Slides({ className, fa }: { className?: string; fa?: boolean }) {
  return (
    <Carousel aria-label={fa ? "پیشنهادها" : "Offers"}>
      <CarouselContent>
        {slides.map((slide, index) => (
          <CarouselItem key={slide.title} className={className}>
            <div
              className={`flex h-37 flex-col rounded-3xl p-4 ${index ? "bg-secondary" : "bg-primary-tint"}`}
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground [&_svg]:size-5">
                {slide.icon}
              </span>
              <span className="mt-auto text-base/5 font-semibold">
                {fa ? slide.fa : slide.title}
              </span>
              {!fa && (
                <span className="text-[15px]/6 text-muted-foreground">
                  {slide.text}
                </span>
              )}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselControls>
        <CarouselDots />
        <CarouselPrevious />
        <CarouselNext />
      </CarouselControls>
    </Carousel>
  )
}

const day = (date: number) => new Date(2026, 11, date)

function Dates({ container }: { container: HTMLElement | null }) {
  return (
    <>
      <DatePicker aria-label="Day" name="day" container={container} />
      <DatePicker
        aria-label="Picked day"
        locale="en-GB"
        defaultValue={day(18)}
        min={day(3)}
        max={day(24)}
        container={container}
      />
      <DatePicker
        mode="range"
        aria-label="Dates"
        title="Dates"
        placeholder="Pick dates"
        locale="en-GB"
        presets={[
          { label: "7 days", value: { from: day(18), to: day(24) } },
          { label: "This year", value: { from: new Date(2026, 0, 1), to: day(24) } },
        ]}
        container={container}
      />
      <div dir="rtl" lang="fa">
        <DatePicker
          aria-label="روز"
          placeholder="یک روز را انتخاب کنید"
          locale="fa-IR"
          previousLabel="قبلی"
          nextLabel="بعدی"
          container={container}
        />
      </div>
    </>
  )
}

function RangeCalendar() {
  const [range, setRange] = React.useState<DateRange | null>({
    from: day(9),
    to: day(17),
  })

  return (
    <div className="max-w-80">
      <Calendar
        mode="range"
        locale="en-GB"
        value={range}
        onValueChange={setRange}
        max={day(24)}
      />
    </div>
  )
}

const tokens = [
  { name: "Gram", symbol: "GRAM", price: 0.5, change: 2.1, balance: 1204.5 },
  { name: "Tether", symbol: "USDT", price: 1, change: 0, balance: 540 },
  { name: "Notcoin", symbol: "NOT", price: 0.008, change: -4.6, balance: 12000 },
  { name: "Dogs", symbol: "DOGS", price: 0.0004, change: 0.8, balance: 80000 },
  { name: "Hamster", symbol: "HMSTR", price: 0.0027, change: -1.2, balance: 5200 },
].map((token) => ({ ...token, value: token.price * token.balance }))

const columns = [
  { key: "price", label: "Price" },
  { key: "change", label: "24h" },
  { key: "balance", label: "Balance" },
  { key: "value", label: "Value" },
] as const

type Key = "name" | (typeof columns)[number]["key"]

export function Tokens() {
  const [sort, setSort] = React.useState<{ key: Key; dir: "asc" | "desc" }>({
    key: "value",
    dir: "desc",
  })
  const rows = tokens.toSorted((a, b) => {
    const [x, y] = [a[sort.key], b[sort.key]]
    const order = x < y ? -1 : x > y ? 1 : 0
    return sort.dir === "asc" ? order : -order
  })
  const sortBy = (key: Key) => ({
    sort: sort.key === key && sort.dir,
    onSort: () =>
      setSort({
        key,
        // Names start at A, and numbers at the largest.
        dir:
          sort.key === key
            ? sort.dir === "desc"
              ? "asc"
              : "desc"
            : key === "name"
              ? "asc"
              : "desc",
      }),
  })
  const money = (value: number, digits = 2) =>
    value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: digits,
    })

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead {...sortBy("name")}>Token</TableHead>
            {columns.map(({ key, label }) => (
              <TableHead key={key} numeric {...sortBy(key)}>
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((token) => (
            <TableRow key={token.symbol} selected={token.symbol === "NOT"}>
              <TableCell>
                <span className="flex items-center gap-3 text-base/5 font-semibold">
                  <Avatar className="size-7 text-xs">
                    <AvatarFallback>{token.name[0]}</AvatarFallback>
                  </Avatar>
                  {token.name}
                  <span className="text-[13px]/4 font-medium text-muted-foreground">
                    {token.symbol}
                  </span>
                </span>
              </TableCell>
              <TableCell numeric>{money(token.price, 4)}</TableCell>
              <TableCell
                numeric
                className={
                  token.change > 0
                    ? "text-success"
                    : token.change < 0
                      ? "text-danger"
                      : "text-muted-foreground"
                }
              >
                {token.change > 0 ? "+" : token.change < 0 ? "−" : ""}
                {Math.abs(token.change).toFixed(1)}%
              </TableCell>
              <TableCell numeric>
                {token.balance.toLocaleString("en-US")}
              </TableCell>
              <TableCell numeric className="font-semibold">
                {money(token.value)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

function Commands({ onSelect }: { onSelect?: (value: string) => void }) {
  return (
    <>
      <CommandInput
        aria-label="Search or type a command"
        placeholder="Search or type a command"
      />
      <CommandList>
        <CommandGroup heading="Actions">
          <CommandItem value="Send" onSelect={onSelect}>
            <ArrowUp />
            Send
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
          <CommandItem value="Receive" onSelect={onSelect}>
            <ArrowDown />
            Receive
            <CommandShortcut>⌘R</CommandShortcut>
          </CommandItem>
          <CommandItem value="Swap" keywords={["exchange"]} onSelect={onSelect}>
            <Swap />
            Swap
            <CommandShortcut>⌘E</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Go to">
          <CommandItem value="Activity" onSelect={onSelect}>
            <Bell />
            Activity
          </CommandItem>
          <CommandItem value="Switch wallet" onSelect={onSelect}>
            <Wallet />
            Switch wallet
          </CommandItem>
          <CommandItem value="Dark theme" onSelect={onSelect}>
            <Moon />
            Dark theme
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandEmpty>
        <CommandEmptyTitle>Nothing found</CommandEmptyTitle>
        Try another word.
      </CommandEmpty>
    </>
  )
}

function CommandWindow({ container }: { container: HTMLElement | null }) {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState("")

  return (
    <>
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => setOpen(true)}
      >
        Open
      </Button>
      <p className="text-[15px]/5 text-muted-foreground">
        {last ? `Last: ${last}` : "Nothing picked yet"}
      </p>
      <CommandDialog open={open} onOpenChange={setOpen} container={container}>
        <Command>
          <Commands
            onSelect={(value) => {
              setLast(value)
              setOpen(false)
            }}
          />
        </Command>
      </CommandDialog>
    </>
  )
}
