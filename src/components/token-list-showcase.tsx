"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Badge } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import { TokenPicker } from "@/registry/carat/components/token-amount"
import {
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
} from "@/registry/carat/components/token-list"

type Token = {
  name: string
  symbol: string
  /** Shortened for the example. A real address is the value of its option. */
  address: string
  balance?: [amount: string, value: string]
  unverified?: boolean
}

const tokens: Token[] = [
  { name: "Gram", symbol: "GRAM", address: "EQGram", balance: ["1,204.50", "$602.25"] },
  { name: "Tether", symbol: "USDT", address: "EQTether", balance: ["350.00", "$350.00"] },
  { name: "Notcoin", symbol: "NOT", address: "EQNotcoin", balance: ["9,800", "$4.10"] },
  { name: "Wrapped Staked Gram Token", symbol: "wsGRAM", address: "EQStaked", balance: ["12,480,350.75", "$6,240,175.38"] },
  { name: "Dogs", symbol: "DOGS", address: "EQDogs" },
  { name: "Hamster Kombat", symbol: "HMSTR", address: "EQHamster" },
  { name: "Catizen", symbol: "CATI", address: "EQCatizen" },
  { name: "Ethena USDe", symbol: "USDe", address: "EQEthena" },
  { name: "USD Bonus", symbol: "USDB", address: "EQBonus", unverified: true },
]

// A token nobody listed. Only its address finds it.
const unlisted: Token = {
  name: "Moonbag",
  symbol: "MOON",
  address: "EQCx7fQw8sDs",
  unverified: true,
}

function find(query: string) {
  const text = query.trim()
  if (text === unlisted.address) return [unlisted]
  return tokens.filter(
    (token) =>
      token.address === text ||
      `${token.name} ${token.symbol}`.toLowerCase().includes(text.toLowerCase())
  )
}

export function TokenListShowcase() {
  return (
    <section aria-label="Token list" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Token list</h2>
      {["Light", "Dark"].map((mode) => (
        <Examples key={mode} mode={mode} />
      ))}
    </section>
  )
}

function Examples({ mode }: { mode: string }) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)

  return (
    <section
      ref={setContainer}
      aria-label={`Token list ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      <div className="flex flex-wrap gap-4">
        <PickerDialog container={container} />
        <PickerDialog container={container} title="You receive" used="EQGram" />
        <PickerDialog container={container} title="Loading" state="loading" />
        <PickerDialog container={container} title="Offline" state="failed" />
      </div>
      <div className="grid gap-8 *:h-110 *:min-w-0 md:grid-cols-2 lg:grid-cols-3">
        <Picker />
        <Picker initialQuery="usd" />
        <Picker initialQuery={unlisted.address} />
        <Picker initialQuery="gramm" />
        <Picker state="loading" />
        <div dir="rtl" lang="fa" className="flex">
          <Picker label="توکن‌های شما" other="توکن‌های دیگر" placeholder="نام یا آدرس" />
        </div>
      </div>
    </section>
  )
}

type PickerProps = {
  value?: string
  onPick?: (address: string) => void
  /** A token that is already on the other side of a swap. */
  used?: string
  initialQuery?: string
  state?: "ready" | "loading" | "failed"
  label?: string
  other?: string
  placeholder?: string
}

function PickerDialog({
  container,
  title = "Choose a token",
  ...props
}: PickerProps & { container: HTMLElement | null; title?: string }) {
  const [open, setOpen] = React.useState(false)
  const [address, setAddress] = React.useState("EQTether")
  const token = [...tokens, unlisted].find((token) => token.address === address)!

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <TokenPicker aria-label={`${title}: ${token.name}`}>
          <Avatar size="sm">
            <AvatarFallback>{token.name[0]}</AvatarFallback>
          </Avatar>
          {token.symbol}
        </TokenPicker>
      </DialogTrigger>
      <TokenListDialogContent container={container}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <Picker
          value={address}
          onPick={(address) => {
            setAddress(address)
            setOpen(false)
          }}
          {...props}
        />
      </TokenListDialogContent>
    </Dialog>
  )
}

function Picker({
  value,
  onPick,
  used,
  initialQuery = "",
  state: initialState = "ready",
  label = "Your tokens",
  other = "Other tokens",
  placeholder = "Name or address",
}: PickerProps) {
  const [query, setQuery] = React.useState(initialQuery)
  const [picked, setPicked] = React.useState(value)
  const [state, setState] = React.useState(initialState)
  const found = find(query)

  const option = (token: Token) => (
    <TokenOption
      key={token.address}
      value={token.address}
      disabled={token.address === used}
    >
      <Avatar aria-hidden>
        <AvatarFallback>{token.name[0]}</AvatarFallback>
      </Avatar>
      <TokenOptionContent>
        <TokenOptionTitle>{token.name}</TokenOptionTitle>
        <TokenOptionDescription>
          {token.symbol}
          {token.unverified && (
            <Badge size="sm" variant="warning">
              Unverified
            </Badge>
          )}
        </TokenOptionDescription>
      </TokenOptionContent>
      {token.balance && (
        <TokenOptionContent align="end">
          <TokenOptionTitle>{token.balance[0]}</TokenOptionTitle>
          <TokenOptionDescription>
            <bdi dir="ltr">{token.balance[1]}</bdi>
          </TokenOptionDescription>
        </TokenOptionContent>
      )}
    </TokenOption>
  )

  return (
    <TokenList value={picked} onValueChange={onPick ?? setPicked}>
      <TokenListSearch
        aria-label={placeholder}
        placeholder={placeholder}
        value={query}
        onValueChange={setQuery}
      />
      <TokenListContent>
        {state === "loading" ? (
          <TokenListLoading />
        ) : state === "failed" ? (
          <TokenListMessage>
            <TokenListMessageTitle>Tokens didn’t load</TokenListMessageTitle>
            <p>Check your connection and try again.</p>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setState("ready")}
            >
              Try again
            </Button>
          </TokenListMessage>
        ) : found.length === 0 ? (
          <TokenListMessage>
            <TokenListMessageTitle>No token found</TokenListMessageTitle>
            <p>Check the spelling, or paste the token’s address.</p>
          </TokenListMessage>
        ) : (
          <TokenListOptions aria-label="Tokens">
            {query.trim() ? (
              <TokenListGroup>{found.map(option)}</TokenListGroup>
            ) : (
              <>
                <TokenListGroup label={label}>
                  {found.filter((token) => token.balance).map(option)}
                </TokenListGroup>
                <TokenListGroup label={other}>
                  {found.filter((token) => !token.balance).map(option)}
                </TokenListGroup>
              </>
            )}
          </TokenListOptions>
        )}
        {state === "ready" && found.includes(unlisted) && (
          <TokenListWarning>
            Anyone can make a token with any name. Compare the address with the
            project’s own site.
          </TokenListWarning>
        )}
      </TokenListContent>
    </TokenList>
  )
}
