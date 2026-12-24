"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Quote, QuoteDetail } from "@/registry/carat/components/quote"
import {
  TokenAmount,
  TokenAmountAction,
  TokenAmountContent,
  TokenAmountError,
  TokenAmountHeader,
  TokenAmountInput,
  TokenAmountLabel,
  TokenAmountNote,
  TokenPicker,
  TokenSwap,
  TokenSwapButton,
} from "@/registry/carat/components/token-amount"
import { formatAmount } from "@/registry/carat/lib/amount"
import { Alert, AlertDescription, AlertTitle } from "@/registry/carat/ui/alert"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderStart,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/registry/carat/ui/toggle-group"
import { IconPlaceholder } from "@/components/icon-placeholder"

// Your data goes here.
const tokens = {
  GRAM: { balance: 1204.5, price: 0.5, decimals: 9 },
  USDT: { balance: 540, price: 1, decimals: 6 },
  NOT: { balance: 12000, price: 0.008, decimals: 9 },
}
const fee = 0.05 // Always in GRAM.
const autoSlippage = 1

type Symbol = keyof typeof tokens

// Good enough for an example. Real amounts need a decimal library. Rounds down,
// so nobody is promised more than they get.
const round = (amount: number, digits: number) =>
  String(Math.floor(amount * 10 ** digits + 1e-6) / 10 ** digits)
const number = (amount: number, digits = 2) =>
  amount.toLocaleString("en", {
    minimumFractionDigits: Math.min(digits, 2),
    maximumFractionDigits: digits,
  })
const dollars = (amount: number) =>
  amount.toLocaleString("en", { style: "currency", currency: "USD" })

/** Asks an exchange for a rate. The more you swap, the worse it gets. */
function getQuote(pay: Symbol, get: Symbol, amount: number) {
  const value = amount * tokens[pay].price
  const impact = Math.min(0.0838 * (value / 600) ** 1.5, 0.99)
  const receives = (value * (1 - impact)) / tokens[get].price
  return { receives, impact, lost: value * impact }
}

export type SwapOrder = {
  pay: string
  amount: string
  get: string
  /** Less than this, and nothing is swapped. */
  atLeast: string
}

type SwapProps = {
  className?: string
  /** For a website without a wallet yet: the main button connects one. */
  onConnect?: () => void
  /**
   * Asks the wallet to sign. The button waits for the promise, and your app says
   * how it went. Without this, the swap is only acted out.
   */
  onSwap?: (order: SwapOrder) => Promise<void>
  /**
   * For a website with a TopNav, where there is more room: a large title, and
   * the costs always open.
   */
  wide?: boolean
  defaultAmount?: string
  /** Adds a back button. A mini app has the one of Telegram instead. */
  onBack?: () => void
  /** Where menus and the settings render. The end of the body by default. */
  container?: HTMLElement | null
}

export function Swap({
  className,
  onConnect,
  onSwap,
  wide = false,
  defaultAmount = "",
  onBack,
  container,
}: SwapProps) {
  const id = React.useId()
  const [pair, setPair] = React.useState<[Symbol, Symbol]>(["GRAM", "USDT"])
  const [amount, setAmount] = React.useState(defaultAmount)
  const [slippage, setSlippage] = React.useState("auto")
  const [status, setStatus] = React.useState<"idle" | "swapping" | "done">(
    "idle"
  )
  const [pay, get] = pair

  // The rate is for this amount. Until the next one arrives there is none.
  const question = `${pay} ${get} ${amount}`
  const [answered, setAnswered] = React.useState(question)
  const isLoading = answered !== question
  React.useEffect(() => {
    const timer = setTimeout(() => setAnswered(question), 500)
    return () => clearTimeout(timer)
  }, [question])

  React.useEffect(() => {
    if (status !== "swapping" || onSwap) return
    // Ask the wallet to sign, then follow the transaction here.
    const timer = setTimeout(() => setStatus("done"), 2000)
    return () => clearTimeout(timer)
  }, [status, onSwap])

  const { balance } = tokens[pay]
  const max = pay === "GRAM" ? balance - fee : balance
  const isEmpty = !Number(amount)
  const isTooMuch = Number(amount) > max
  const { receives, impact, lost } = getQuote(pay, get, Number(amount) || 1)
  const isBad = !isEmpty && !isLoading && !isTooMuch && impact > 0.05
  const percent = slippage === "auto" ? autoSlippage : Number(slippage) || 0
  const received = isEmpty ? "" : round(receives, 2)
  const atLeast = number(Number(round(receives * (1 - percent / 100), 2)))

  const change = (next: { pair?: [Symbol, Symbol]; amount?: string }) => {
    if (next.pair) setPair(next.pair)
    if (next.amount !== undefined) setAmount(next.amount)
    setStatus("idle")
  }

  const swap = async () => {
    setStatus("swapping")
    if (!onSwap) return
    try {
      await onSwap({ pay, amount, get, atLeast })
    } finally {
      setStatus("idle")
    }
  }

  const picker = (side: 0 | 1) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <TokenPicker
          aria-label={`Token: ${pair[side]}`}
          disabled={status === "swapping"}
        >
          <Avatar size="sm">
            <AvatarFallback>{pair[side][0]}</AvatarFallback>
          </Avatar>
          {pair[side]}
        </TokenPicker>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={container}>
        <DropdownMenuRadioGroup
          value={pair[side]}
          onValueChange={(value) => {
            const token = value as Symbol
            // Picking the token of the other side switches the two.
            if (token === pair[1 - side]) change({ pair: [get, pay] })
            else change({ pair: side ? [pay, token] : [token, get] })
          }}
        >
          {Object.keys(tokens).map((symbol) => (
            <DropdownMenuRadioItem key={symbol} value={symbol}>
              {symbol}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const settings = (
    <SwapSettings
      container={container}
      value={slippage}
      onValueChange={setSlippage}
    />
  )

  return (
    <div className={cn("mx-auto w-full max-w-118 min-w-0", className)}>
      {wide ? (
        <PageHeader size="lg">
          <PageHeaderContent>
            <PageHeaderTitle>Swap</PageHeaderTitle>
          </PageHeaderContent>
          <PageHeaderActions>{settings}</PageHeaderActions>
        </PageHeader>
      ) : (
        <PageHeader>
          {onBack && (
            <PageHeaderStart>
              <PageHeaderBack onClick={onBack} />
            </PageHeaderStart>
          )}
          <PageHeaderContent>
            <PageHeaderTitle>Swap</PageHeaderTitle>
            <PageHeaderDescription>
              Rate updates every 10 s
            </PageHeaderDescription>
          </PageHeaderContent>
          <PageHeaderActions>{settings}</PageHeaderActions>
        </PageHeader>
      )}
      <div className="flex flex-col gap-4 px-4 pt-2 pb-4">
        <TokenSwap>
          <TokenAmount>
            <TokenAmountHeader>
              <TokenAmountLabel htmlFor={`${id}-pay`}>You pay</TokenAmountLabel>
              <TokenAmountAction
                disabled={status === "swapping"}
                onClick={() => change({ amount: round(max, 4) })}
              >
                Max: {number(Number(round(max, 2)))}
              </TokenAmountAction>
            </TokenAmountHeader>
            <TokenAmountContent>
              <TokenAmountInput
                id={`${id}-pay`}
                value={amount}
                decimals={tokens[pay].decimals}
                disabled={status === "swapping"}
                aria-invalid={isTooMuch}
                aria-describedby={`${id}-note`}
                onValueChange={(amount) => change({ amount })}
              />
              {picker(0)}
            </TokenAmountContent>
            {isTooMuch ? (
              <TokenAmountError id={`${id}-note`}>
                {Number(amount) > balance
                  ? "Over your balance"
                  : "Not enough for the fee"}
              </TokenAmountError>
            ) : (
              <TokenAmountNote id={`${id}-note`}>
                ≈ {dollars(Number(amount) * tokens[pay].price)}
              </TokenAmountNote>
            )}
          </TokenAmount>
          <TokenAmount>
            <TokenAmountHeader>
              <TokenAmountLabel htmlFor={`${id}-get`}>You get</TokenAmountLabel>
              <span className="text-muted-foreground">
                Balance: {formatAmount(String(tokens[get].balance))}
              </span>
            </TokenAmountHeader>
            <TokenAmountContent>
              <TokenAmountInput
                id={`${id}-get`}
                readOnly
                loading={isLoading && !isEmpty}
                value={received}
                onValueChange={() => {}}
              />
              {picker(1)}
            </TokenAmountContent>
            <TokenAmountNote>
              {isLoading && !isEmpty ? (
                <Skeleton variant="text" className="w-14" />
              ) : (
                `≈ ${dollars(Number(received) * tokens[get].price)}`
              )}
            </TokenAmountNote>
          </TokenAmount>
          <TokenSwapButton
            aria-label="Switch the tokens"
            disabled={status === "swapping"}
            onClick={() =>
              change({
                pair: [get, pay],
                amount: isLoading ? amount : received,
              })
            }
          />
        </TokenSwap>
        <Quote
          collapsible={!wide}
          loading={isLoading}
          warning={isBad && "Bad rate"}
          rate={`1 ${pay} ≈ ${number(receives / (Number(amount) || 1), 4)} ${get}`}
        >
          {!isEmpty && (
            <>
              <QuoteDetail label="You get at least" loading={isLoading}>
                {atLeast} {get}
              </QuoteDetail>
              <QuoteDetail
                label="Price impact"
                loading={isLoading}
                destructive={isBad}
              >
                {impact < 0.0001 ? "< 0.01" : `−${number(impact * 100)}`}%
              </QuoteDetail>
            </>
          )}
          <QuoteDetail label="Slippage">
            {slippage === "auto" ? `Auto, ${autoSlippage}%` : `${percent}%`}
          </QuoteDetail>
          <QuoteDetail label="Network fee">≈ {fee} GRAM</QuoteDetail>
        </Quote>
        {isBad && (
          <Alert variant="destructive">
            <AlertTitle>You lose about {dollars(lost)}</AlertTitle>
            <AlertDescription>
              Too few people trade these tokens for an amount this large. Try a
              smaller one.
            </AlertDescription>
          </Alert>
        )}
        {status === "done" && (
          <Alert variant="success" onClose={() => setStatus("idle")}>
            <AlertTitle>
              You got {number(Number(received))} {get}
            </AlertTitle>
          </Alert>
        )}
        {onConnect ? (
          <Button size="lg" onClick={onConnect}>
            Connect wallet
          </Button>
        ) : (
          <Button
            size="lg"
            variant={isBad ? "destructive" : "default"}
            loading={status === "swapping"}
            disabled={isEmpty || isTooMuch || isLoading || status === "done"}
            onClick={swap}
          >
            {isEmpty
              ? "Enter an amount"
              : isTooMuch
                ? `Not enough ${pay}`
                : isBad
                  ? "Swap anyway"
                  : "Swap"}
          </Button>
        )}
      </div>
    </div>
  )
}

const presets = ["0.5", "1", "3"]

/** How much worse the rate may get before the swap is called off. */
function SwapSettings({
  value,
  onValueChange,
  container,
}: {
  value: string
  onValueChange: (value: string) => void
  container?: HTMLElement | null
}) {
  const isOwn = value !== "auto" && !presets.includes(value)
  const [own, setOwn] = React.useState(isOwn ? value : "")

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="icon-sm" variant="ghost" aria-label="Swap settings">
          <IconPlaceholder
            hugeicons="Settings02Icon"
            lucide="SettingsIcon"
            tabler="IconSettings"
            phosphor="GearIcon"
            remixicon="RiSettings3Line"
            aria-hidden
          />
        </Button>
      </DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Swap settings</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription className="text-[15px]/5 font-medium text-pretty">
            The rate can change before the swap is done. If it gets worse by
            more than this, nothing is swapped.
          </DialogDescription>
          <ToggleGroup
            type="single"
            size="sm"
            aria-label="Slippage"
            value={own ? "" : value}
            onValueChange={(next) => {
              if (!next) return
              setOwn("")
              onValueChange(next)
            }}
          >
            <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
            {presets.map((preset) => (
              <ToggleGroupItem key={preset} value={preset}>
                {preset}%
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <InputGroup>
            <InputGroupInput
              aria-label="Your own, in %"
              placeholder="Your own, in %"
              inputMode="decimal"
              value={own}
              onChange={(event) => {
                const next = event.target.value.replace(",", ".")
                if (!/^\d{0,2}(\.\d{0,2})?$/.test(next)) return
                setOwn(next)
                onValueChange(Number(next) ? next : "auto")
              }}
            />
            {own && <InputGroupAddon align="inline-end">%</InputGroupAddon>}
          </InputGroup>
          {Number(own) > 5 && (
            <Alert variant="warning">
              <AlertDescription>
                With more than 5%, others can make you pay a much worse rate.
              </AlertDescription>
            </Alert>
          )}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button size="lg">Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
