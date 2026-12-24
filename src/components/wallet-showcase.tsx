"use client"

import * as React from "react"

import { ArrowDown, ArrowUp } from "@/components/example-icons"
import { Example, ExampleSection, Screen } from "@/components/example-section"
import { SendDialog, SendPage } from "@/registry/carat/blocks/send/components/send"
import { Swap } from "@/registry/carat/blocks/swap/components/swap"
import { WalletHome } from "@/registry/carat/blocks/wallet-home/components/wallet-home"
import { AmountVisibility } from "@/registry/carat/components/amount-visibility"
import {
  Asset,
  AssetAmount,
  AssetChange,
  AssetContent,
  AssetDescription,
  AssetList,
  AssetListLoading,
  AssetTitle,
  AssetValue,
} from "@/registry/carat/components/assets"
import {
  Balance,
  BalanceAmount,
  BalanceChange,
  BalanceLabel,
} from "@/registry/carat/components/balance"
import { Quote, QuoteDetail } from "@/registry/carat/components/quote"
import {
  RecipientAddress,
  RecipientContent,
  RecipientError,
  RecipientInput,
  RecipientName,
  RecipientSelected,
} from "@/registry/carat/components/recipient"
import {
  WalletAction,
  WalletActions,
} from "@/registry/carat/components/wallet-actions"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  TopNav,
  TopNavActions,
  TopNavLink,
  TopNavLinks,
} from "@/registry/carat/ui/top-nav"

export function WalletShowcase() {
  return (
    <ExampleSection title="Wallet: home, send, swap">
      {(container) => (
        <>
          <Example title="Home on a computer">
            <Home className="h-160" />
          </Example>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Example title="Home on a phone">
              <Home className="h-160 max-w-96" phone />
            </Example>
            <Example title="A new wallet">
              <Home className="h-160 max-w-96" phone isNew />
            </Example>
            <Example title="Send">
              <SendScreen />
            </Example>
            <Example title="To an exchange">
              <SendScreen
                defaultValue={{
                  recipient: {
                    name: "Example Exchange",
                    address: "EQCcaratExampleAddressDoNotSendAnythingHere0p9Rt",
                    needsComment: true,
                  },
                  amount: "125.5",
                }}
              />
            </Example>
            <Example title="Swap">
              <SwapScreen defaultAmount="125.5" />
            </Example>
            <Example title="A bad rate">
              <SwapScreen defaultAmount="1200" />
            </Example>
          </div>
          <Example title="Swap on a website">
            <SwapWebsite />
          </Example>
          <Example title="Send on a website" className="items-start">
            <SendWindow container={container} />
          </Example>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <States />
            <Persian />
          </div>
        </>
      )}
    </ExampleSection>
  )
}

// Which bar shows depends on the width of the window, not of this small screen.
const phoneClasses =
  "[&_[data-slot=bottom-bar]]:block! [&_[data-slot=sidebar]]:hidden! [&_[data-slot=wallet-header]]:grid! [&_main]:pt-0! [&_main]:pb-28!"

function Home({
  className,
  phone = false,
  isNew,
}: {
  className: string
  phone?: boolean
  isNew?: boolean
}) {
  const [screen, setScreen] = React.useState<HTMLElement | null>(null)

  return (
    <Screen
      ref={setScreen}
      className={`${className} ${phone ? phoneClasses : ""}`}
    >
      <div className="h-full overflow-y-auto">
        <WalletHome
          className="min-h-full [&_[data-slot=sidebar]]:h-160"
          isNew={isNew}
          container={screen}
        />
      </div>
    </Screen>
  )
}

function SendScreen(
  props: Pick<React.ComponentProps<typeof SendPage>, "defaultValue">
) {
  const [screen, setScreen] = React.useState<HTMLElement | null>(null)
  const [round, setRound] = React.useState(0)

  return (
    <Screen ref={setScreen} className="h-160 max-w-96">
      <div className="h-full overflow-y-auto">
        <SendPage
          key={round}
          className="min-h-full"
          container={screen}
          onClose={() => setRound(round + 1)}
          onDetails={() => setRound(round + 1)}
          {...props}
        />
      </div>
    </Screen>
  )
}

function SwapScreen({ defaultAmount }: { defaultAmount: string }) {
  const [screen, setScreen] = React.useState<HTMLElement | null>(null)

  return (
    <Screen ref={setScreen} className="h-160 max-w-96">
      <div className="h-full overflow-y-auto">
        <Swap defaultAmount={defaultAmount} container={screen} />
      </div>
    </Screen>
  )
}

function SwapWebsite() {
  const [screen, setScreen] = React.useState<HTMLElement | null>(null)

  return (
    <Screen ref={setScreen} className="h-170">
      <div className="h-full overflow-y-auto">
        <TopNav brand={<a href="#home">Carat</a>}>
          <TopNavLinks container={screen}>
            <TopNavLink href="#swap" active>
              Swap
            </TopNavLink>
            <TopNavLink href="#pools">Pools</TopNavLink>
            <TopNavLink href="#help">Help</TopNavLink>
          </TopNavLinks>
          <TopNavActions>
            <Button size="sm">Connect wallet</Button>
          </TopNavActions>
        </TopNav>
        <Swap
          wide
          className="py-6"
          defaultAmount="125.5"
          container={screen}
        />
      </div>
    </Screen>
  )
}

function SendWindow({ container }: { container: HTMLElement | null }) {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Send
      </Button>
      <SendDialog open={open} onOpenChange={setOpen} container={container} />
    </>
  )
}

function States() {
  const [text, setText] = React.useState("alexx.ton")

  return (
    <>
      <Example title="Loading">
        <Balance>
          <BalanceLabel>Total balance</BalanceLabel>
          <BalanceAmount />
          <BalanceChange loading />
        </Balance>
        <AssetListLoading rows={3} />
        <Quote loading rate="">
          <QuoteDetail label="You get at least" loading />
        </Quote>
      </Example>
      <Example title="Hidden, and a long balance">
        <AmountVisibility defaultHidden>
          <Balance>
            <BalanceLabel>Total balance</BalanceLabel>
            <BalanceAmount value="$1,284,500,000.00" />
            <BalanceChange trend="up">+$12.40 (0.97%) today</BalanceChange>
          </Balance>
          <AssetList aria-label="Tokens">
            <Asset>
              <Avatar aria-hidden>
                <AvatarFallback>G</AvatarFallback>
              </Avatar>
              <AssetContent>
                <AssetTitle>Gram</AssetTitle>
                <AssetDescription>
                  $0.50 <AssetChange trend="up">+2.4%</AssetChange>
                </AssetDescription>
              </AssetContent>
              <AssetContent align="end">
                <AssetAmount>12,480,350.75 GRAM</AssetAmount>
                <AssetValue>$6,240,175.38</AssetValue>
              </AssetContent>
            </Asset>
          </AssetList>
        </AmountVisibility>
      </Example>
      <Example title="Recipient">
        <RecipientInput
          aria-label="Checking"
          checking
          value="alex.ton"
          onValueChange={() => {}}
        />
        <div className="flex flex-col gap-2">
          <RecipientInput
            aria-label="Not found"
            aria-invalid={text !== ""}
            placeholder="Address or .ton name"
            value={text}
            onValueChange={setText}
            onScan={() => {}}
          />
          <RecipientError>
            {text && "No wallet has this name. Check the spelling."}
          </RecipientError>
        </div>
        <RecipientSelected onClear={() => {}}>
          <Avatar aria-hidden>
            <AvatarFallback>A</AvatarFallback>
          </Avatar>
          <RecipientContent>
            <RecipientName>a-very-long-name-for-a-wallet.ton</RecipientName>
            <RecipientAddress>UQBc…x7Qe</RecipientAddress>
          </RecipientContent>
        </RecipientSelected>
      </Example>
    </>
  )
}

function Persian() {
  const [text, setText] = React.useState("")

  return (
    <Example title="From right to left">
      <div dir="rtl" lang="fa" className="flex min-w-0 flex-col gap-4">
        <AmountVisibility>
          <Balance>
            <BalanceLabel hideLabel="پنهان کردن" showLabel="نشان دادن">
              موجودی کل
            </BalanceLabel>
            <BalanceAmount value="$1,284.50" />
            <BalanceChange trend="up" hiddenLabel="برای دیدن بزنید">
              <bdi dir="ltr">+$12.40</bdi> امروز
            </BalanceChange>
          </Balance>
          <WalletActions>
            <WalletAction icon={<ArrowUp />}>ارسال</WalletAction>
            <WalletAction icon={<ArrowDown />}>دریافت</WalletAction>
          </WalletActions>
          <AssetList aria-label="توکن‌ها">
            <Asset>
              <Avatar aria-hidden>
                <AvatarFallback>G</AvatarFallback>
              </Avatar>
              <AssetContent>
                <AssetTitle>گرام</AssetTitle>
                <AssetDescription>
                  $0.50 <AssetChange trend="down">−1.2%</AssetChange>
                </AssetDescription>
              </AssetContent>
              <AssetContent align="end">
                <AssetAmount>1,204.5 GRAM</AssetAmount>
                <AssetValue>$602.25</AssetValue>
              </AssetContent>
            </Asset>
          </AssetList>
        </AmountVisibility>
        <RecipientInput
          aria-label="گیرنده"
          placeholder="نشانی یا نام .ton"
          pasteLabel="چسباندن"
          scanLabel="اسکن کد"
          clearLabel="پاک کردن"
          value={text}
          onValueChange={setText}
          onScan={() => {}}
        />
        <Quote rate="1 GRAM ≈ 0.4985 USDT">
          <QuoteDetail label="دست‌کم می‌گیرید">61.93 USDT</QuoteDetail>
          <QuoteDetail label="کارمزد شبکه">≈ 0.05 GRAM</QuoteDetail>
        </Quote>
      </div>
    </Example>
  )
}
