import * as React from "react"

import { ArrowDown, Wallet } from "@/components/example-icons"
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/registry/carat/ui/avatar"
import { Card, CardContent } from "@/registry/carat/ui/card"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/carat/ui/item"

// Stands in for a photo.
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><linearGradient id="a" x2="1" y2="1"><stop stop-color="#FAC28C"/><stop offset=".55" stop-color="#DB788C"/><stop offset="1" stop-color="#5C549E"/></linearGradient><path fill="url(#a)" d="M0 0h80v80H0z"/></svg>'
)}`

const sizes = ["xs", "sm", "default", "lg", "xl"] as const
const badgeSizes = ["default", "lg", "xl"] as const
const network = "bg-foreground text-background"

export function AvatarShowcase() {
  return (
    <section aria-label="Avatar" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Avatar</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Avatar ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <div className="flex flex-wrap gap-x-16 gap-y-8">
            <Row label="Letter">
              {sizes.map((size) => (
                <Avatar key={size} size={size}>
                  <AvatarFallback>A</AvatarFallback>
                </Avatar>
              ))}
            </Row>
            <Row label="Icon">
              {sizes.map((size) => (
                <Avatar key={size} size={size}>
                  <AvatarFallback>
                    <Wallet />
                  </AvatarFallback>
                </Avatar>
              ))}
            </Row>
            <Row label="Picture">
              {sizes.map((size) => (
                <Avatar key={size} size={size}>
                  <AvatarImage src={picture} alt="Mina" />
                  <AvatarFallback>M</AvatarFallback>
                </Avatar>
              ))}
            </Row>
            <Row label="Online">
              {badgeSizes.map((size) => (
                <Avatar key={size} size={size}>
                  <AvatarImage src={picture} alt="Mina" />
                  <AvatarFallback>M</AvatarFallback>
                  <AvatarBadge role="img" aria-label="Online" />
                </Avatar>
              ))}
            </Row>
            <Row label="With an icon">
              {badgeSizes.map((size) => (
                <Avatar key={size} size={size}>
                  <AvatarFallback>B</AvatarFallback>
                  <AvatarBadge>
                    <ArrowDown />
                  </AvatarBadge>
                </Avatar>
              ))}
            </Row>
            <Row label="With a network">
              {badgeSizes.map((size) => (
                <Avatar key={size} size={size}>
                  <AvatarFallback>U</AvatarFallback>
                  <AvatarBadge className={network}>T</AvatarBadge>
                </Avatar>
              ))}
            </Row>
            <Row label="Group">
              {(["sm", "default", "lg"] as const).map((size) => (
                <Group key={size} size={size} />
              ))}
            </Row>
            <Row label="Right to left">
              <div dir="rtl" className="flex items-center gap-4">
                <Avatar size="lg">
                  <AvatarFallback>م</AvatarFallback>
                  <AvatarBadge role="img" aria-label="آنلاین" />
                </Avatar>
                <Group size="lg" />
              </div>
            </Row>
          </div>
          <div className="grid items-start gap-6 md:grid-cols-2">
            <ItemGroup>
              <Token name="Gram" detail="GRAM" amount="1,204.50" />
              <Token name="Tether" detail="USDT on TON" amount="350.00">
                <AvatarBadge className={network}>T</AvatarBadge>
              </Token>
              <Token name="Alice" detail="Received" amount="+40.00">
                <AvatarBadge>
                  <ArrowDown />
                </AvatarBadge>
              </Token>
            </ItemGroup>
            <Card>
              <CardContent className="flex flex-col items-center gap-4">
                <Avatar size="xl">
                  <AvatarFallback>M</AvatarFallback>
                  <AvatarBadge role="img" aria-label="Online" />
                </Avatar>
                <span className="text-[17px]/5 font-bold">Mina</span>
                <span className="flex items-center gap-2 text-[13px]/4 font-medium text-muted-foreground">
                  <Group size="sm" />8 shared contacts
                </span>
              </CardContent>
            </Card>
          </div>
        </section>
      ))}
    </section>
  )
}

function Group({ size }: { size: "sm" | "default" | "lg" }) {
  return (
    <AvatarGroup size={size}>
      {["A", "M", "S"].map((letter) => (
        <Avatar key={letter}>
          <AvatarFallback>{letter}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+5</AvatarGroupCount>
    </AvatarGroup>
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
    <div className="flex flex-col gap-3">
      <span className="text-[13px]/[18px] font-bold text-muted-foreground">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-4">{children}</div>
    </div>
  )
}

function Token({
  name,
  detail,
  amount,
  children,
}: {
  name: string
  detail: string
  amount: string
  children?: React.ReactNode
}) {
  return (
    <Item>
      <ItemMedia aria-hidden>
        <Avatar>
          <AvatarFallback>{name[0]}</AvatarFallback>
          {children}
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{name}</ItemTitle>
        <ItemDescription>{detail}</ItemDescription>
      </ItemContent>
      <ItemContent>
        <ItemTitle>{amount}</ItemTitle>
      </ItemContent>
    </Item>
  )
}
