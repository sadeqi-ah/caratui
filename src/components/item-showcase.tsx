import * as React from "react"

import {
  ArrowDown,
  ArrowUp,
  Bell,
  Chevron,
  Globe,
  Lock,
  Wallet,
} from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSection,
  ItemSectionLabel,
  ItemSectionNote,
  ItemTitle,
} from "@/registry/carat/ui/item"
import { Switch } from "@/registry/carat/ui/switch"

export function ItemShowcase() {
  return (
    <section aria-label="Item" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Item</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Item ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Settings />
            <Section label="Assets">
              <Token name="Gram" symbol="GRAM" amount="1,204.50" fiat="$602.25" />
              <Token name="Tether" symbol="USDT" amount="350.00" fiat="$350.00" />
              <Token
                name="A token with a very long name that does not fit"
                symbol="LONG"
                amount="12.00"
                fiat="$4.10"
              />
            </Section>
            <Activity />
            <Section label="No media">
              <Item>
                <ItemContent>
                  <ItemTitle>Network</ItemTitle>
                </ItemContent>
                <ItemActions>Mainnet</ItemActions>
              </Item>
              <Item>
                <ItemContent>
                  <ItemTitle>Network fee</ItemTitle>
                </ItemContent>
                <ItemActions>0.05 GRAM</ItemActions>
              </Item>
              <Item asChild>
                <button type="button">
                  <ItemContent>
                    <ItemTitle>Slippage</ItemTitle>
                  </ItemContent>
                  <ItemActions>
                    1%
                    <Chevron />
                  </ItemActions>
                </button>
              </Item>
            </Section>
            <Section label="With a button">
              {["Fragment", "Getgems"].map((name) => (
                <Item key={name}>
                  <ItemMedia variant="image" aria-hidden>
                    {name[0]}
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{name}</ItemTitle>
                    <ItemDescription>Connected today</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button size="sm" variant="soft" aria-label={`Open ${name}`}>
                      Open
                    </Button>
                  </ItemActions>
                </Item>
              ))}
            </Section>
            <div dir="rtl" lang="fa">
              <Section label="راست به چپ">
                <Item asChild>
                  <button type="button">
                    <ItemMedia variant="icon">
                      <Globe />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>زبان</ItemTitle>
                    </ItemContent>
                    <ItemActions>
                      فارسی
                      <Chevron />
                    </ItemActions>
                  </button>
                </Item>
                <Token name="گرم" symbol="GRAM" amount="1,204.50" fiat="$602.25" />
              </Section>
            </div>
          </div>
        </section>
      ))}
    </section>
  )
}

function Section({
  label,
  note,
  children,
}: {
  label: string
  note?: string
  children: React.ReactNode
}) {
  const id = React.useId()

  return (
    <ItemSection aria-labelledby={id}>
      <ItemSectionLabel id={id}>{label}</ItemSectionLabel>
      <ItemGroup>{children}</ItemGroup>
      {note && <ItemSectionNote>{note}</ItemSectionNote>}
    </ItemSection>
  )
}

function Settings() {
  const id = React.useId()

  return (
    <Section label="Settings" note="You can change these at any time.">
      <Item asChild>
        <label htmlFor={id}>
          <ItemMedia variant="icon">
            <Bell />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Notifications</ItemTitle>
          </ItemContent>
          <ItemActions>
            <Switch id={id} defaultChecked />
          </ItemActions>
        </label>
      </Item>
      <Item asChild>
        <button type="button">
          <ItemMedia variant="icon">
            <Globe />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Language</ItemTitle>
          </ItemContent>
          <ItemActions>
            English
            <Chevron />
          </ItemActions>
        </button>
      </Item>
      <Item asChild>
        <button type="button" disabled>
          <ItemMedia variant="icon">
            <Lock />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Security</ItemTitle>
          </ItemContent>
          <ItemActions>
            <Chevron />
          </ItemActions>
        </button>
      </Item>
    </Section>
  )
}

export function Token({
  name,
  symbol,
  amount,
  fiat,
}: Record<"name" | "symbol" | "amount" | "fiat", string>) {
  return (
    <Item asChild>
      <button type="button">
        <ItemMedia variant="image" aria-hidden>
          {name[0]}
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{name}</ItemTitle>
          <ItemDescription>{symbol}</ItemDescription>
        </ItemContent>
        <ItemContent>
          <ItemTitle>{amount}</ItemTitle>
          <ItemDescription>{fiat}</ItemDescription>
        </ItemContent>
      </button>
    </Item>
  )
}

function Activity() {
  return (
    <Section label="Activity">
      <Item>
        <ItemMedia variant="image" className="bg-success-soft text-success">
          <ArrowDown />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Received</ItemTitle>
          <ItemDescription>From alice.ton</ItemDescription>
        </ItemContent>
        <ItemContent>
          <ItemTitle className="text-success">+40.00 GRAM</ItemTitle>
          <ItemDescription>10:24</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="image" className="bg-accent text-accent-foreground">
          <ArrowUp />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Sent</ItemTitle>
          <ItemDescription>To bob.ton</ItemDescription>
        </ItemContent>
        <ItemContent>
          <ItemTitle>−12.50 GRAM</ItemTitle>
          <ItemDescription>Yesterday</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="image">
          <Wallet />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Wallet created</ItemTitle>
          <ItemDescription>Dec 20</ItemDescription>
        </ItemContent>
      </Item>
    </Section>
  )
}
