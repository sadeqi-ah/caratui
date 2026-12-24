"use client"

import * as React from "react"

import {
  AmountError,
  AmountField,
  AmountInput,
  AmountToggle,
} from "@/registry/carat/components/amount-input"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import { Card, CardContent } from "@/registry/carat/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/carat/ui/item"
import { Skeleton } from "@/registry/carat/ui/skeleton"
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

const balance = "1204.5"
const rate = 0.5

// Good enough for an example. Real amounts need a decimal library.
const convert = (amount: string, by: number) =>
  amount && String(Number((Number(amount) * by).toFixed(2)))
const dollars = (amount: string) =>
  Number(amount).toLocaleString("en", { style: "currency", currency: "USD" })

export function AmountShowcase() {
  return (
    <section aria-label="Amount" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Amount</h2>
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
      aria-label={`Amount ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      <div className="grid items-start gap-8 *:min-w-0 md:grid-cols-2 lg:grid-cols-3">
        <Send initial="125.5" />
        <Send initial="12345.678901234" />
        <Send initial="" />
        <Swap container={container} />
        <Card>
          <CardContent>
            <Swap container={container} />
          </CardContent>
        </Card>
        <div className="flex flex-col gap-4">
          <Side title="Loading" loading />
          <Side title="Disabled" disabled />
          <div dir="rtl" lang="fa" className="flex flex-col gap-4">
            <Side title="می‌پردازید" />
            <AmountInput
              value="125.5"
              onValueChange={() => {}}
              symbol="گرم"
              aria-label="مبلغ"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function Send({ initial }: { initial: string }) {
  const [inDollars, setInDollars] = React.useState(false)
  const [amount, setAmount] = React.useState(initial)
  const id = React.useId()
  const grams = inDollars ? convert(amount, 1 / rate) : amount
  const tooMuch = Number(grams) > Number(balance)

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => event.preventDefault()}
    >
      <AmountField>
        <AmountInput
          name="amount"
          aria-label="Amount"
          aria-invalid={tooMuch}
          aria-describedby={id}
          value={amount}
          onValueChange={setAmount}
          decimals={inDollars ? 2 : 9}
          symbol={inDollars ? "USD" : "GRAM"}
        />
        <AmountToggle
          aria-label={`Type in ${inDollars ? "Gram" : "dollars"}`}
          onClick={() => {
            setAmount(convert(amount, inDollars ? 1 / rate : rate))
            setInDollars(!inDollars)
          }}
        >
          {inDollars
            ? `≈ ${grams || 0} GRAM`
            : `≈ ${dollars(convert(amount, rate))}`}
        </AmountToggle>
        <AmountError id={id}>
          {tooMuch && "You have 1,204.50 GRAM. Enter a smaller amount."}
        </AmountError>
      </AmountField>
      <ItemGroup>
        <Item>
          <ItemMedia variant="image">G</ItemMedia>
          <ItemContent>
            <ItemTitle>Gram</ItemTitle>
            <ItemDescription>1,204.50 GRAM</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button
              type="button"
              size="xs"
              variant="soft"
              onClick={() => {
                setInDollars(false)
                setAmount(balance)
              }}
            >
              Max
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>
      <Button size="lg" disabled={!Number(amount) || tooMuch}>
        Continue
      </Button>
    </form>
  )
}

function Swap({ container }: { container: HTMLElement | null }) {
  const id = React.useId()
  const [amount, setAmount] = React.useState("125.5")
  const [tokens, setTokens] = React.useState(["GRAM", "USDT"])
  const tooMuch = Number(amount) > Number(balance)
  const by = tokens[0] === tokens[1] ? 1 : tokens[0] === "GRAM" ? rate : 1 / rate

  const picker = (side: number) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <TokenPicker aria-label={`Token: ${tokens[side]}`}>
          <Avatar size="sm">
            <AvatarFallback>{tokens[side][0]}</AvatarFallback>
          </Avatar>
          {tokens[side]}
        </TokenPicker>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={container}>
        <DropdownMenuRadioGroup
          value={tokens[side]}
          onValueChange={(token) => setTokens(tokens.with(side, token))}
        >
          <DropdownMenuRadioItem value="GRAM">GRAM</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="USDT">USDT</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div className="flex flex-col gap-4">
      <TokenSwap>
        <TokenAmount>
          <TokenAmountHeader>
            <TokenAmountLabel htmlFor={`${id}-pay`}>You pay</TokenAmountLabel>
            <TokenAmountAction onClick={() => setAmount(balance)}>
              Max: 1,204.50
            </TokenAmountAction>
          </TokenAmountHeader>
          <TokenAmountContent>
            <TokenAmountInput
              id={`${id}-pay`}
              value={amount}
              onValueChange={setAmount}
              aria-invalid={tooMuch}
              aria-describedby={`${id}-note`}
            />
            {picker(0)}
          </TokenAmountContent>
          {tooMuch ? (
            <TokenAmountError id={`${id}-note`}>
              You have 1,204.50 {tokens[0]}
            </TokenAmountError>
          ) : (
            <TokenAmountNote id={`${id}-note`}>
              ≈ {dollars(convert(amount, rate))}
            </TokenAmountNote>
          )}
        </TokenAmount>
        <TokenAmount>
          <TokenAmountHeader>
            <TokenAmountLabel htmlFor={`${id}-receive`}>
              You receive
            </TokenAmountLabel>
          </TokenAmountHeader>
          <TokenAmountContent>
            <TokenAmountInput
              id={`${id}-receive`}
              value={convert(amount, by)}
              onValueChange={(value) => setAmount(convert(value, 1 / by))}
            />
            {picker(1)}
          </TokenAmountContent>
          <TokenAmountNote>≈ {dollars(convert(amount, rate))}</TokenAmountNote>
        </TokenAmount>
        <TokenSwapButton
          aria-label="Switch sides"
          onClick={() => setTokens(tokens.toReversed())}
        />
      </TokenSwap>
      <Button size="lg" disabled={!Number(amount) || tooMuch}>
        Review swap
      </Button>
    </div>
  )
}

function Side({
  title,
  ...props
}: { title: string } & Pick<
  React.ComponentProps<typeof TokenAmountInput>,
  "loading" | "disabled"
>) {
  const id = React.useId()
  const [value, setValue] = React.useState("125.5")

  return (
    <TokenAmount>
      <TokenAmountHeader>
        <TokenAmountLabel htmlFor={id}>{title}</TokenAmountLabel>
      </TokenAmountHeader>
      <TokenAmountContent>
        <TokenAmountInput
          id={id}
          value={value}
          onValueChange={setValue}
          {...props}
        />
        <TokenPicker disabled={props.disabled}>
          <Avatar size="sm">
            <AvatarFallback>G</AvatarFallback>
          </Avatar>
          GRAM
        </TokenPicker>
      </TokenAmountContent>
      <TokenAmountNote>
        {props.loading ? (
          <Skeleton variant="text" className="w-14" />
        ) : (
          <bdi dir="ltr">≈ $62.75</bdi>
        )}
      </TokenAmountNote>
    </TokenAmount>
  )
}
