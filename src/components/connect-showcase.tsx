"use client"

import * as React from "react"
import { toast } from "sonner"

import { Example, ExampleSection, Screen } from "@/components/example-section"
import { ConfirmInWallet } from "@/registry/carat/blocks/connect-wallet/components/confirm-in-wallet"
import {
  ConnectWallet,
  type ConnectedAccount,
} from "@/registry/carat/blocks/connect-wallet/components/connect-wallet"
import {
  Swap,
  type SwapOrder,
} from "@/registry/carat/blocks/swap/components/swap"
import { WalletHome } from "@/registry/carat/blocks/wallet-home/components/wallet-home"
import {
  ConnectedApps,
  ConnectRequest,
  MessageRequest,
  TransactionRequest,
  type RequestPreview,
} from "@/registry/carat/blocks/wallet-requests/components/wallet-requests"
import {
  RequestChange,
  RequestChanges,
  RequestFrom,
  RequestPermission,
  RequestPermissions,
} from "@/registry/carat/components/app-request"
import { ConnectButton } from "@/registry/carat/components/connect-button"
import {
  WalletOption,
  WalletOptions,
} from "@/registry/carat/components/wallet-options"
import { Button } from "@/registry/carat/ui/button"
import { Toaster } from "@/registry/carat/ui/sonner"
import {
  TopNav,
  TopNavActions,
  TopNavLink,
  TopNavLinks,
} from "@/registry/carat/ui/top-nav"

const address = "UQAbcaratExampleAddressDoNotSendAnythingHere0x7Qe"
const shop = "UQCrcaratExampleAddressDoNotSendAnythingHere0t4Zn"

const minutes = (count: number) => Date.now() + count * 60 * 1000 - 28 * 1000
const wait = (time: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, time))

export function ConnectShowcase() {
  return (
    <ExampleSection title="TON Connect">
      {(container) => (
        <>
          <Example title="An app on a computer">
            <SwapApp wide container={container} />
          </Example>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Example title="An app on a phone">
              <SwapApp />
            </Example>
            <Example title="Declined, then too late">
              <SwapApp unlucky />
            </Example>
            <Example title="Connected apps">
              <Apps />
            </Example>
          </div>
          <Example title="What a wallet is asked for">
            <Requests container={container} />
          </Example>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Parts />
            <Persian />
          </div>
        </>
      )}
    </ExampleSection>
  )
}

/** A whole app: connects a wallet, asks it to sign, and says how it went. */
function SwapApp({
  wide = false,
  unlucky = false,
  container,
}: {
  wide?: boolean
  unlucky?: boolean
  container?: HTMLElement | null
}) {
  const [screen, setScreen] = React.useState<HTMLElement | null>(null)
  const id = React.useId()
  const [account, setAccount] = React.useState<ConnectedAccount | null>(null)
  const [isChoosing, setChoosing] = React.useState(false)
  const [isWaiting, setWaiting] = React.useState(false)
  const [request, setRequest] = React.useState<{
    order: SwapOrder
    until: number
  }>()
  const layer = wide ? container : screen

  const send = async (order: SwapOrder) => {
    setRequest({ order, until: Date.now() + (unlucky ? 4000 : 272_000) })
    setWaiting(true)
    // Send it with TON Connect here, and follow the transaction.
    await wait(4000)
    if (unlucky) return
    setWaiting(false)
    toast.success(`You got ${order.atLeast} ${order.get}`, {
      action: { label: "View", onClick: () => {} },
      toasterId: id,
    })
  }

  const connect = (
    <ConnectWallet
      account={account}
      onAccountChange={setAccount}
      open={isChoosing}
      onOpenChange={setChoosing}
      container={layer}
      {...(unlucky && {
        connect: async (wallet) => {
          await wait(1500)
          // Only the first one says no.
          if (wallet?.inTelegram) throw new Error("Declined")
          return { address, wallet: wallet ?? { name: "Tonkeeper" } }
        },
      })}
    />
  )

  return (
    <Screen ref={setScreen} className={wide ? "h-170" : "h-160 max-w-96"}>
      <div className="h-full overflow-y-auto">
        {wide ? (
          <TopNav brand={<a href="#home">Example Swap</a>}>
            <TopNavLinks container={screen}>
              <TopNavLink href="#swap" active>
                Swap
              </TopNavLink>
              <TopNavLink href="#pools">Pools</TopNavLink>
            </TopNavLinks>
            <TopNavActions>{connect}</TopNavActions>
          </TopNav>
        ) : (
          <header className="flex h-14 items-center justify-between gap-3 px-4">
            <span className="truncate text-[17px]/5 font-bold">
              Example Swap
            </span>
            {connect}
          </header>
        )}
        <Swap
          wide={wide}
          className={wide ? "py-6" : undefined}
          defaultAmount="125.5"
          container={layer}
          onConnect={account ? undefined : () => setChoosing(true)}
          onSwap={send}
        />
      </div>
      {account && request && (
        <ConfirmInWallet
          open={isWaiting}
          onOpenChange={setWaiting}
          wallet={account.wallet}
          onPhone={account.onPhone}
          summary={`${request.order.amount} ${request.order.pay} for at least ${request.order.atLeast} ${request.order.get}`}
          until={request.until}
          onRetry={() => setWaiting(false)}
          container={layer}
        />
      )}
      <div className="absolute">
        <Toaster id={id} position="bottom-center" />
      </div>
    </Screen>
  )
}

const swapApp = { name: "Example Swap", site: "swap.example" }
const swapPreview: RequestPreview = {
  changes: [
    { token: "Gram", amount: "−125.5 GRAM", value: "$62.75" },
    { token: "Tether", amount: "+61.94 USDT", value: "$61.94", incoming: true },
  ],
  fee: "0.05 GRAM",
  to: shop,
}

const transactions = {
  Swap: { app: swapApp, preview: swapPreview, minutes: 5 },
  "Takes everything": {
    app: { name: "Example Gift", site: "free-gift.example" },
    preview: {
      changes: [
        { token: "Gram", amount: "−1,204.45 GRAM", value: "$602.22" },
        { token: "Tether", amount: "−540 USDT", value: "$540.00" },
      ],
      fee: "0.05 GRAM",
      to: "UQZzcaratExampleAddressDoNotSendAnythingHere0x9kPw",
      problem: "drain",
      problemText:
        "This sends almost everything you have to an address that is one day old.",
    },
  },
  "Not clear": {
    app: { name: "Example Game", site: "game.example" },
    preview: {
      changes: [{ token: "Gram", amount: "−2 GRAM", value: "$1.00" }],
      fee: null,
      to: "UQGmcaratExampleAddressDoNotSendAnythingHere0x4fLd",
      problem: "unknown",
    },
  },
  "Several transfers": {
    app: { name: "Example Pay", site: "pay.example" },
    preview: {
      changes: [{ token: "Gram", amount: "−40 GRAM", value: "$20.00" }],
      transfers: [
        {
          name: "maria.ton",
          address: "UQAzcaratExampleAddressDoNotSendAnythingHere0xHh3r",
          amount: "25 GRAM",
        },
        { name: "alex.ton", address: shop, amount: "10 GRAM" },
        {
          address: "UQDdcaratExampleAddressDoNotSendAnythingHere0x77Lp",
          amount: "5 GRAM",
          isNew: true,
        },
      ],
      fee: "0.02 GRAM",
    },
  },
  "No GRAM for the fee": {
    app: swapApp,
    preview: {
      changes: [
        { token: "Tether", amount: "−100 USDT", value: "$100.00" },
        {
          token: "Gram",
          amount: "+198.8 GRAM",
          value: "$99.40",
          incoming: true,
        },
      ],
      fee: "0.05 GRAM",
      problem: "fee",
      problemText:
        "You need 0.05 GRAM and have 0.01. Your USDT stays where it is.",
    },
  },
  "Too late": { app: swapApp, preview: swapPreview, minutes: 0.55 },
} satisfies Record<
  string,
  {
    app: { name: string; site: string }
    preview: RequestPreview
    minutes?: number
  }
>

/** In the page of a wallet, on a computer and in a small screen. */
function Requests({ container }: { container: HTMLElement | null }) {
  const [phone, setPhone] = React.useState<HTMLElement | null>(null)

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      <div className="flex flex-1 flex-wrap content-start gap-2">
        <RequestButtons container={container} />
      </div>
      <Screen ref={setPhone} className="h-160 w-full max-w-96">
        <div className="h-full overflow-y-auto">
          <WalletHome
            className="min-h-full [&_[data-slot=bottom-bar]]:hidden! [&_[data-slot=sidebar]]:hidden! [&_[data-slot=wallet-header]]:grid! [&_main]:pt-0!"
            container={phone}
          />
        </div>
        <div className="absolute inset-x-4 bottom-4 flex flex-wrap justify-center gap-2 rounded-[24px] bg-card p-3">
          <RequestButtons container={phone} />
        </div>
      </Screen>
    </div>
  )
}

function RequestButtons({ container }: { container: HTMLElement | null }) {
  const [open, setOpen] = React.useState("")
  const [name, setName] = React.useState<keyof typeof transactions>("Swap")
  const [preview, setPreview] = React.useState<RequestPreview>()
  const [until, setUntil] = React.useState<number>()
  const transaction = transactions[name]
  const shared = (name: string) => ({
    open: open === name,
    onOpenChange: (next: boolean) => setOpen(next ? name : ""),
    container,
  })

  return (
    <>
      {["Connect", "Fake site", "Message"].map((name) => (
        <Button
          key={name}
          size="sm"
          variant="secondary"
          onClick={() => setOpen(name)}
        >
          {name}
        </Button>
      ))}
      {(Object.keys(transactions) as (keyof typeof transactions)[]).map(
        (name) => (
          <Button
            key={name}
            size="sm"
            variant="secondary"
            onClick={() => {
              const next: { preview: RequestPreview; minutes?: number } =
                transactions[name]
              setName(name)
              setPreview(undefined)
              setUntil(next.minutes && minutes(next.minutes))
              setOpen("Transaction")
              setTimeout(() => setPreview(next.preview), 1200)
            }}
          >
            {name}
          </Button>
        )
      )}
      <ConnectRequest
        {...shared("Connect")}
        app={swapApp}
        accounts={[
          { name: "My wallet", address, balance: "$1,284.50" },
          { name: "Savings", address: shop, balance: "$8,020.00" },
        ]}
        onConnect={() => {}}
      />
      <ConnectRequest
        {...shared("Fake site")}
        app={{
          name: "Example Swap",
          site: "swap-example.xyz",
          copies: "swap.example",
        }}
        accounts={[{ name: "My wallet", address, balance: "$1,284.50" }]}
        onConnect={() => {}}
      />
      <MessageRequest
        {...shared("Message")}
        app={{ name: "Example NFTs", site: "nfts.example" }}
        message={"Sign in to Example NFTs\nCode 48213, 24 December 2026"}
        onSign={() => {}}
      />
      <TransactionRequest
        {...shared("Transaction")}
        app={transaction.app}
        preview={preview}
        until={until}
        onConfirm={() => wait(1500)}
        onGetFee={() => setOpen("")}
        onReturn={() => setOpen("")}
      />
    </>
  )
}

function Apps() {
  const [apps, setApps] = React.useState([
    { name: "Example Swap", site: "swap.example", time: "today" },
    { name: "Example NFTs", site: "nfts.example", time: "12 Dec" },
    { name: "Example Game", site: "game.example", time: "3 Nov" },
  ])

  return (
    <Screen className="h-160 max-w-96">
      <div className="h-full overflow-y-auto">
        <ConnectedApps
          className="min-h-full"
          apps={apps}
          onBack={() => {}}
          onDisconnect={(app) => setApps(apps.filter((one) => one !== app))}
        />
      </div>
    </Screen>
  )
}

function Parts() {
  return (
    <Example title="Parts">
      <div className="flex flex-wrap gap-3">
        <ConnectButton />
        <ConnectButton connecting />
        <ConnectButton address={address} />
        <ConnectButton address={address} name="alex.ton" />
      </div>
      <WalletOptions>
        <WalletOption name="Tonkeeper" note="Installed" />
        <WalletOption name="MyTonWallet" note="Opens the app" opening />
        <WalletOption name="Tonhub" note="Not on this phone" disabled />
      </WalletOptions>
      <RequestChanges>
        <RequestChange
          label="You pay"
          token="A token with a very long name"
          amount="−12,480,350.75 GRAM"
          value="$6,240,175.38"
        />
        <RequestChange loading />
      </RequestChanges>
    </Example>
  )
}

function Persian() {
  return (
    <Example title="From right to left">
      <div dir="rtl" lang="fa" className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap gap-3">
          <ConnectButton>اتصال کیف پول</ConnectButton>
          <ConnectButton address={address} />
        </div>
        <WalletOptions label="کیف پول‌ها">
          <WalletOption name="Tonkeeper" note="نصب شده" />
          <WalletOption name="Tonhub" note="برنامه باز می‌شود" />
        </WalletOptions>
        <RequestFrom name="صرافی نمونه" site="swap.example" />
        <RequestChanges>
          <RequestChange
            label="می‌پردازید"
            token="گرام"
            amount="−125.5 GRAM"
            value="$62.75"
          />
          <RequestChange
            incoming
            label="دست‌کم می‌گیرید"
            token="تتر"
            amount="+61.94 USDT"
            value="$61.94"
          />
        </RequestChanges>
        <RequestPermissions>
          <RequestPermission>دیدن نشانی و موجودی شما</RequestPermission>
          <RequestPermission allowed={false}>
            جابه‌جایی پول بدون اجازهٔ شما
          </RequestPermission>
        </RequestPermissions>
      </div>
    </Example>
  )
}
