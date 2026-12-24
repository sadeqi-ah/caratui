import * as React from "react"

import { Alert, Bell, Check, ErrorIcon, Info, Lock } from "@/components/example-icons"
import { Badge, BadgeCount, BadgeDot } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/carat/ui/item"

const badges = [
  { variant: "secondary", label: "Draft", Icon: Lock },
  { variant: "default", label: "New", Icon: Bell },
  { variant: "success", label: "Received", Icon: Check },
  { variant: "warning", label: "Pending", Icon: Alert },
  { variant: "destructive", label: "Failed", Icon: ErrorIcon },
  { variant: "info", label: "Testnet", Icon: Info },
] as const

export function BadgeShowcase() {
  return (
    <section aria-label="Badge" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Badge</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Badge ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2">
            <div className="flex flex-col gap-5">
              <Row label="Default">
                {badges.map(({ variant, label }) => (
                  <Badge key={label} variant={variant}>
                    {label}
                  </Badge>
                ))}
              </Row>
              <Row label="With an icon">
                {badges.map(({ variant, label, Icon }) => (
                  <Badge key={label} variant={variant}>
                    <Icon />
                    {label}
                  </Badge>
                ))}
              </Row>
              <Row label="Small">
                {badges.map(({ variant, label }) => (
                  <Badge key={label} variant={variant} size="sm">
                    {label}
                  </Badge>
                ))}
              </Row>
              <Row label="Count and dot">
                <BadgeCount count={3} />
                <BadgeCount count={24} />
                <BadgeCount count={120} />
                <BadgeCount count={3} variant="secondary" />
                <BadgeDot />
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="Notifications, some are new"
                >
                  <Bell />
                  <BadgeDot className="absolute end-3 top-3" />
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="Notifications, 3 new"
                >
                  <Bell />
                  <BadgeCount count={3} className="absolute -end-0.5 -top-0.5" />
                </Button>
              </Row>
            </div>
            <ItemGroup>
              <Token name="Gram" symbol="GRAM" amount="1,204.50">
                <Badge size="sm">APY 4.2%</Badge>
              </Token>
              <Token name="Tether" symbol="USDT" amount="350.00">
                <Badge size="sm" variant="success">
                  Verified
                </Badge>
              </Token>
              <Token
                name="A token with a very long name that does not fit"
                symbol="LONG"
                amount="12.00"
              >
                <Badge size="sm" variant="warning">
                  Low liquidity
                </Badge>
              </Token>
            </ItemGroup>
          </div>
        </section>
      ))}
    </section>
  )
}

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px]/[18px] font-bold text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

function Token({
  name,
  symbol,
  amount,
  children,
}: {
  name: string
  symbol: string
  amount: string
  children: React.ReactNode
}) {
  return (
    <Item>
      <ItemMedia variant="image" aria-hidden>
        {name[0]}
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <span className="truncate">{name}</span>
          {children}
        </ItemTitle>
        <ItemDescription>{symbol}</ItemDescription>
      </ItemContent>
      <ItemContent>
        <ItemTitle>{amount}</ItemTitle>
      </ItemContent>
    </Item>
  )
}
