"use client"

import * as React from "react"

import { SendDialog } from "@/registry/carat/blocks/send/components/send"
import {
  AmountVisibility,
  PrivateAmount,
} from "@/registry/carat/components/amount-visibility"
import {
  Asset,
  AssetAmount,
  AssetChange,
  AssetContent,
  AssetDescription,
  AssetList,
  AssetTitle,
  AssetValue,
} from "@/registry/carat/components/assets"
import {
  Balance,
  BalanceAmount,
  BalanceChange,
  BalanceLabel,
} from "@/registry/carat/components/balance"
import {
  Transaction,
  TransactionAmount,
  TransactionAmounts,
  TransactionContent,
  TransactionDescription,
  TransactionGroup,
  TransactionTitle,
  TransactionValue,
} from "@/registry/carat/components/transactions"
import {
  WalletAction,
  WalletActions,
} from "@/registry/carat/components/wallet-actions"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { BottomBar, BottomBarItem } from "@/registry/carat/ui/bottom-bar"
import { Button } from "@/registry/carat/ui/button"
import { Card } from "@/registry/carat/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/carat/ui/empty"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderStart,
} from "@/registry/carat/ui/page-header"
import {
  Sidebar,
  SidebarContent,
  SidebarExpanded,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
} from "@/registry/carat/ui/sidebar"
import { IconPlaceholder } from "@/components/icon-placeholder"

// Your data goes here.
const account = { name: "My wallet", address: "UQAb…x7Qe" }
const minus = "−"
const tokens = [
  { name: "Gram", price: "$0.50", change: 2.4, amount: "1,204.5", symbol: "GRAM", value: "$602.25" },
  { name: "Tether", price: "$1.00", change: 0, amount: "540", symbol: "USDT", value: "$540.00" },
  { name: "Notcoin", price: "$0.008", change: -1.2, amount: "12,000", symbol: "NOT", value: "$96.00" },
  { name: "Dogs", price: "$0.0004", change: 5.1, amount: "80,000", symbol: "DOGS", value: "$32.00" },
  { name: "Hamster", price: "$0.0027", change: -0.6, amount: "5,200", symbol: "HMSTR", value: "$14.25" },
]
const activity = [
  { type: "received", name: "maria.ton", text: "Received, 14:32", amount: "+25 GRAM", value: "$12.50" },
  { type: "sent", name: "alex.ton", text: "Sent, 11:08", amount: `${minus}120.5 GRAM`, value: "$60.25" },
  { type: "swapped", name: "Gram to Tether", text: "Swapped, 09:47", amount: "+49.80 USDT", value: `${minus}100 GRAM` },
  { type: "sent", name: "maria.ton", text: "Sent, yesterday", amount: `${minus}8 USDT`, value: "$8.00" },
] as const

const percent = (change: number) =>
  `${change > 0 ? "+" : change < 0 ? minus : ""}${Math.abs(change).toFixed(1)}%`
const trend = (change: number) =>
  change > 0 ? "up" : change < 0 ? "down" : "flat"

const places = [
  { name: "Wallet", icon: <WalletGlyph /> },
  { name: "Swap", icon: <SwapGlyph /> },
  { name: "Explore", icon: <ExploreGlyph /> },
  { name: "Activity", icon: <ActivityGlyph /> },
]

export function WalletHome({
  className,
  isNew = false,
  onSend,
  onReceive,
  onBuy,
  container,
}: {
  className?: string
  /** A wallet that nothing was sent to yet. */
  isNew?: boolean
  /** Opens a window by default. A phone can go to a SendPage instead. */
  onSend?: () => void
  onReceive?: () => void
  onBuy?: () => void
  /** Where windows and tips render. The end of the body by default. */
  container?: HTMLElement | null
}) {
  const [isSending, setSending] = React.useState(false)
  const [place, setPlace] = React.useState("Wallet")

  // Use the links of your router in both bars, and leave the state out.
  const link = (name: string) => ({
    active: name === place,
    onClick: (event: React.MouseEvent) => {
      event.preventDefault()
      setPlace(name)
    },
  })

  return (
    <AmountVisibility>
      <SidebarLayout className={className}>
        <Sidebar container={container}>
          <SidebarHeader>
            <SidebarExpanded className="text-xl/7 font-extrabold">
              Your logo
            </SidebarExpanded>
            <SidebarTrigger />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              {places.map(({ name, icon }) => (
                <SidebarItem
                  key={name}
                  href="#place"
                  icon={icon}
                  tooltipContainer={container}
                  {...link(name)}
                >
                  {name}
                </SidebarItem>
              ))}
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <Avatar aria-hidden>
              <AvatarFallback>{account.name[0]}</AvatarFallback>
            </Avatar>
            <SidebarExpanded className="flex-1 justify-between">
              <AccountText />
              <AccountButton />
            </SidebarExpanded>
          </SidebarFooter>
        </Sidebar>
        <main className="min-w-0 flex-1 pb-28 md:pt-8 md:pb-8">
          <PageHeader data-slot="wallet-header" className="md:hidden">
            <PageHeaderStart className="gap-3">
              <Avatar aria-hidden>
                <AvatarFallback>{account.name[0]}</AvatarFallback>
              </Avatar>
              <AccountText />
            </PageHeaderStart>
            <PageHeaderActions>
              <AccountButton />
            </PageHeaderActions>
          </PageHeader>
          {place === "Wallet" ? (
            <Overview
              isNew={isNew}
              onSend={onSend ?? (() => setSending(true))}
              onReceive={onReceive}
              onBuy={onBuy}
              onActivity={() => setPlace("Activity")}
            />
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>{place}</EmptyTitle>
                <EmptyDescription>Your page goes here.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </main>
        <BottomBar className="md:hidden">
          {places.map(({ name, icon }) => (
            <BottomBarItem key={name} icon={icon} {...link(name)}>
              {name}
            </BottomBarItem>
          ))}
        </BottomBar>
      </SidebarLayout>
      <SendDialog
        open={isSending}
        onOpenChange={setSending}
        container={container}
      />
    </AmountVisibility>
  )
}

function AccountText() {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-base/5 font-semibold">{account.name}</span>
      <span dir="ltr" className="text-xs/4 font-medium text-muted-foreground">
        {account.address}
      </span>
    </span>
  )
}

function AccountButton() {
  return (
    <Button size="icon-sm" variant="ghost" aria-label="Account">
      <IconPlaceholder
        hugeicons="MoreHorizontalIcon"
        lucide="EllipsisIcon"
        tabler="IconDots"
        phosphor="DotsThreeIcon"
        remixicon="RiMoreLine"
        aria-hidden
      />
    </Button>
  )
}

/** One column, and two once there is room next to the sidebar. */
function Overview({
  isNew,
  onSend,
  onReceive,
  onBuy,
  onActivity,
}: {
  isNew: boolean
  onSend: () => void
  onReceive?: () => void
  onBuy?: () => void
  onActivity: () => void
}) {
  return (
    <div className="@container mx-auto w-full max-w-5xl">
      <div className="grid grid-cols-1 items-start gap-6 px-4 *:min-w-0 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,45%)] @2xl:px-6 @4xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="flex flex-col gap-6 pt-6 @2xl:pt-0">
          <Balance>
            <BalanceLabel>Total balance</BalanceLabel>
            <BalanceAmount value={isNew ? "$0.00" : "$1,284.50"} />
            <BalanceChange trend={isNew ? "flat" : "up"}>
              {isNew ? "Nothing here yet" : "+$12.40 (0.97%) today"}
            </BalanceChange>
          </Balance>
          <WalletActions>
            <WalletAction
              icon={<SendGlyph />}
              disabled={isNew}
              onClick={onSend}
            >
              Send
            </WalletAction>
            <WalletAction icon={<ReceiveGlyph />} onClick={onReceive}>
              Receive
            </WalletAction>
            <WalletAction icon={<BuyGlyph />} onClick={onBuy}>
              Buy
            </WalletAction>
          </WalletActions>
          {isNew ? (
            <Card className="py-0">
              <Empty>
                <EmptyMedia>
                  <WalletGlyph />
                </EmptyMedia>
                <EmptyHeader>
                  <EmptyTitle>Your first tokens</EmptyTitle>
                  <EmptyDescription>
                    Show your address to someone, or buy some with a card.
                  </EmptyDescription>
                </EmptyHeader>
                <Button size="sm" onClick={onReceive}>
                  Receive
                </Button>
              </Empty>
            </Card>
          ) : (
            <AssetList aria-label="Tokens">
              {tokens.map(
                ({ name, price, change, amount, symbol, value }) => (
                  <Asset key={symbol}>
                    <Avatar aria-hidden>
                      <AvatarFallback>{name[0]}</AvatarFallback>
                    </Avatar>
                    <AssetContent>
                      <AssetTitle>{name}</AssetTitle>
                      <AssetDescription>
                        {price}
                        <AssetChange trend={trend(change)}>
                          {percent(change)}
                        </AssetChange>
                      </AssetDescription>
                    </AssetContent>
                    <AssetContent align="end">
                      <AssetAmount>
                        {amount} {symbol}
                      </AssetAmount>
                      <AssetValue>{value}</AssetValue>
                    </AssetContent>
                  </Asset>
                )
              )}
            </AssetList>
          )}
        </div>
        {/* On a phone it has a place of its own in the bar. */}
        <section
          aria-label="Activity"
          className="hidden flex-col gap-2 @2xl:flex"
        >
          <div className="flex min-h-8 items-center justify-between gap-3 ps-4">
            <h2 className="text-[17px]/5 font-bold">Activity</h2>
            {!isNew && (
              <Button size="sm" variant="ghost" onClick={onActivity}>
                See all
              </Button>
            )}
          </div>
          {isNew ? (
            <Card className="py-0">
              <Empty>
                <EmptyDescription>
                  What you send and receive will show up here.
                </EmptyDescription>
              </Empty>
            </Card>
          ) : (
            <TransactionGroup>
              {activity.map(({ type, name, text, amount, value }, index) => (
                <Transaction key={index} type={type} onClick={onActivity}>
                  <TransactionContent>
                    <TransactionTitle>{name}</TransactionTitle>
                    <TransactionDescription>{text}</TransactionDescription>
                  </TransactionContent>
                  <TransactionAmounts>
                    <TransactionAmount>
                      <PrivateAmount>{amount}</PrivateAmount>
                    </TransactionAmount>
                    <TransactionValue>
                      <PrivateAmount>{value}</PrivateAmount>
                    </TransactionValue>
                  </TransactionAmounts>
                </Transaction>
              ))}
            </TransactionGroup>
          )}
        </section>
      </div>
    </div>
  )
}

function SendGlyph() {
  return (
    <IconPlaceholder
      hugeicons="ArrowUp02Icon"
      lucide="ArrowUpIcon"
      tabler="IconArrowUp"
      phosphor="ArrowUpIcon"
      remixicon="RiArrowUpLine"
    />
  )
}

function ReceiveGlyph() {
  return (
    <IconPlaceholder
      hugeicons="ArrowDown02Icon"
      lucide="ArrowDownIcon"
      tabler="IconArrowDown"
      phosphor="ArrowDownIcon"
      remixicon="RiArrowDownLine"
    />
  )
}

function BuyGlyph() {
  return (
    <IconPlaceholder
      hugeicons="CreditCardIcon"
      lucide="CreditCardIcon"
      tabler="IconCreditCard"
      phosphor="CreditCardIcon"
      remixicon="RiBankCardLine"
    />
  )
}

function WalletGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Wallet01Icon"
      lucide="WalletIcon"
      tabler="IconWallet"
      phosphor="WalletIcon"
      remixicon="RiWalletLine"
    />
  )
}

function SwapGlyph() {
  return (
    <IconPlaceholder
      hugeicons="ArrowDataTransferVerticalIcon"
      lucide="ArrowDownUpIcon"
      tabler="IconArrowsDownUp"
      phosphor="ArrowsDownUpIcon"
      remixicon="RiArrowUpDownLine"
    />
  )
}

function ExploreGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Globe02Icon"
      lucide="GlobeIcon"
      tabler="IconWorld"
      phosphor="GlobeIcon"
      remixicon="RiGlobalLine"
    />
  )
}

function ActivityGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Clock01Icon"
      lucide="ClockIcon"
      tabler="IconClock"
      phosphor="ClockIcon"
      remixicon="RiTimeLine"
    />
  )
}
