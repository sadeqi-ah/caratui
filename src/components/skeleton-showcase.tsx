import * as React from "react"

import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/carat/ui/item"
import { Skeleton } from "@/registry/carat/ui/skeleton"

const tokens = [
  { name: "Gram", symbol: "GRAM", amount: "1,204.50", value: "$602.25" },
  { name: "Tether", symbol: "USDT", amount: "350.00", value: "$350.00" },
  { name: "Notcoin", symbol: "NOT", amount: "9,800", value: "$4.10" },
]

export function SkeletonShowcase() {
  const [loading, setLoading] = React.useState(true)

  return (
    <section aria-label="Skeleton" className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-extrabold">Skeleton</h2>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setLoading(!loading)}
        >
          {loading ? "Show the content" : "Load again"}
        </Button>
      </div>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Skeleton ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <div className="flex flex-wrap items-start gap-10">
            <div className="flex flex-col gap-2">
              <span className="text-[30px]/[38px]">
                <Skeleton variant="text" className="w-40" />
              </span>
              <span className="text-base/5">
                <Skeleton variant="text" className="w-30" />
              </span>
              <span className="text-[13px]/4">
                <Skeleton variant="text" className="w-18" />
              </span>
            </div>
            <Skeleton className="size-9" />
            <Skeleton className="size-7 rounded-[8px]" />
            <Skeleton className="h-12 w-40" />
            <Skeleton className="h-30 w-60" />
          </div>
          <div
            aria-busy={loading}
            className="grid items-start gap-6 md:grid-cols-2"
          >
            {loading ? (
              <ItemGroup>
                <LoadingToken />
                <LoadingToken />
                <LoadingToken />
              </ItemGroup>
            ) : (
              <ItemGroup>
                {tokens.map((token) => (
                  <Token key={token.name} {...token} />
                ))}
              </ItemGroup>
            )}
            <div className="flex flex-col items-center gap-6">
              <div className="flex flex-col items-center gap-1">
                <span className="text-[30px]/[38px] font-extrabold">
                  {loading ? (
                    <Skeleton variant="text" className="w-42" />
                  ) : (
                    "$956.35"
                  )}
                </span>
                <span className="text-[13px]/4 font-medium text-muted-foreground">
                  {loading ? (
                    <Skeleton variant="text" className="w-22" />
                  ) : (
                    "alice.ton"
                  )}
                </span>
              </div>
              <div className="flex w-full gap-3 *:flex-1">
                {loading ? (
                  <>
                    <Skeleton className="h-12" />
                    <Skeleton className="h-12" />
                  </>
                ) : (
                  <>
                    <Button variant="soft">Receive</Button>
                    <Button>Send</Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}
    </section>
  )
}

function LoadingToken() {
  return (
    <Item>
      <ItemMedia>
        <Skeleton className="size-9" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <Skeleton variant="text" className="w-24" />
        </ItemTitle>
        <ItemDescription>
          <Skeleton variant="text" className="w-11" />
        </ItemDescription>
      </ItemContent>
      <ItemContent>
        <ItemTitle>
          <Skeleton variant="text" className="w-16" />
        </ItemTitle>
        <ItemDescription>
          <Skeleton variant="text" className="w-12" />
        </ItemDescription>
      </ItemContent>
    </Item>
  )
}

function Token({ name, symbol, amount, value }: (typeof tokens)[number]) {
  return (
    <Item>
      <ItemMedia aria-hidden>
        <Avatar>
          <AvatarFallback>{name[0]}</AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{name}</ItemTitle>
        <ItemDescription>{symbol}</ItemDescription>
      </ItemContent>
      <ItemContent>
        <ItemTitle>{amount}</ItemTitle>
        <ItemDescription>{value}</ItemDescription>
      </ItemContent>
    </Item>
  )
}
