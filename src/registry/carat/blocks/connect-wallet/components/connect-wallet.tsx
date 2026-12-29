"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { AppIcon } from "@/registry/carat/components/app-icon"
import {
  RequestStatus,
  RequestStatusIcon,
  useRequestFocus,
} from "@/registry/carat/components/app-request"
import { ConnectButton } from "@/registry/carat/components/connect-button"
import {
  WalletOption,
  WalletOptions,
} from "@/registry/carat/components/wallet-options"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBack,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/carat/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import { QRCode } from "@/registry/carat/ui/qr-code"
import { IconPlaceholder } from "@/components/icon-placeholder"

export type ConnectableWallet = {
  name: string
  icon?: string
  /** Its extension is in this browser. */
  installed?: boolean
  /** The wallet inside Telegram. On a phone it goes first. */
  inTelegram?: boolean
}

export type ConnectedAccount = {
  address: string
  wallet: ConnectableWallet
  /** The wallet is on a phone, and this page is not. */
  onPhone?: boolean
}

// Your data goes here. TON Connect has a list of wallets, and a link of its own
// for each time someone connects.
const exampleWallets: ConnectableWallet[] = [
  { name: "Telegram Money", inTelegram: true },
  { name: "Tonkeeper", installed: true },
  { name: "MyTonWallet", installed: true },
  { name: "Tonhub" },
]
const exampleLink = "https://example.com/connect?id=carat-example"
const exampleAddress = "UQAbcaratExampleAddressDoNotSendAnythingHere0x7Qe"

/** Stands for the TON Connect SDK. Somebody who declines makes it reject. */
async function exampleConnect(wallet: ConnectableWallet | null) {
  await new Promise((resolve) => setTimeout(resolve, wallet ? 2500 : 8000))
  return { address: exampleAddress, wallet: wallet ?? exampleWallets[1] }
}

type View =
  | { name: "choose" }
  /** No wallet is a code that any of them can read. */
  | { name: "code"; wallet?: ConnectableWallet }
  | { name: "opening"; wallet: ConnectableWallet }
  | { name: "declined"; wallet?: ConnectableWallet; onPhone: boolean }

type ConnectWalletProps = {
  className?: string
  /** The name of your app, for its letter in the middle of the code. */
  appName?: string
  account: ConnectedAccount | null
  onAccountChange: (account: ConnectedAccount | null) => void
  wallets?: ConnectableWallet[]
  /**
   * What the code holds. On a computer it is beside the list, so it can be read
   * before anything is pressed. Set the account and close the list then.
   */
  link?: string
  /**
   * Opens the wallet, and waits for the answer. The wallet is null when any of
   * them may read the code. Reject when the person declined. The signal tells
   * that nobody is waiting any more.
   */
  connect?: (
    wallet: ConnectableWallet | null,
    signal: AbortSignal
  ) => Promise<{ address: string; wallet: ConnectableWallet }>
  /** Opens the list from another button, such as the main one of a page. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Where the menu and the dialog render. The end of the body by default. */
  container?: HTMLElement | null
}

/** The button for the corner of an app, with everything that opens from it. */
export function ConnectWallet({
  className,
  appName = "Example Swap",
  account,
  onAccountChange,
  wallets = exampleWallets,
  link = exampleLink,
  connect = exampleConnect,
  open: openProp,
  onOpenChange,
  container,
}: ConnectWalletProps) {
  const [ownOpen, setOwnOpen] = React.useState(false)
  const [view, setView] = React.useState<View>({ name: "choose" })
  const waiting = React.useRef<AbortController>(undefined)
  // Connecting replaces the button that opened the list, so the focus goes to
  // the one with the address.
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const isConnected = React.useRef(false)
  const open = openProp ?? ownOpen
  const focusProps = useRequestFocus(view.name)

  const stop = () => {
    waiting.current?.abort()
    waiting.current = undefined
  }
  React.useEffect(() => () => waiting.current?.abort(), [])

  const setOpen = (next: boolean) => {
    if (!next) stop()
    setOwnOpen(next)
    onOpenChange?.(next)
  }
  const show = (next: View) => {
    stop()
    setView(next)
  }

  const start = async (wallet: ConnectableWallet | null, onPhone = !wallet) => {
    show(
      wallet && !onPhone
        ? { name: "opening", wallet }
        : { name: "code", wallet: wallet ?? undefined }
    )
    const request = new AbortController()
    waiting.current = request
    try {
      const answer = await connect(wallet, request.signal)
      if (request.signal.aborted) return
      isConnected.current = true
      onAccountChange({ ...answer, onPhone })
      setOpen(false)
    } catch {
      if (!request.signal.aborted)
        setView({ name: "declined", wallet: wallet ?? undefined, onPhone })
    }
  }

  return (
    <>
      {account ? (
        <AccountMenu
          ref={buttonRef}
          className={className}
          account={account}
          container={container}
          onChange={() => {
            setView({ name: "choose" })
            // After the menu gave the focus back, so the dialog can do the same.
            setTimeout(() => setOpen(true))
          }}
          onDisconnect={() => {
            onAccountChange(null)
            setTimeout(() => buttonRef.current?.focus())
          }}
        />
      ) : (
        <ConnectButton
          ref={buttonRef}
          className={className}
          connecting={open && view.name === "opening"}
          onClick={() => {
            setView({ name: "choose" })
            setOpen(true)
          }}
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          container={container}
          {...focusProps}
          onCloseAutoFocus={(event) => {
            if (!isConnected.current) return
            isConnected.current = false
            event.preventDefault()
            buttonRef.current?.focus()
          }}
          // Only these two have a description.
          {...(view.name !== "opening" &&
            view.name !== "declined" && { "aria-describedby": undefined })}
          className={cn(view.name === "choose" && "md:max-w-190")}
          // The next time starts from the list again.
          onAnimationEnd={(event) => {
            if (event.currentTarget.dataset.state === "closed")
              setView({ name: "choose" })
          }}
        >
          {/* It looks at its own width, not at that of the screen. */}
          <div className="@container flex min-h-0 grow flex-col">
            {view.name === "choose" ? (
              <ChooseView
                appName={appName}
                link={link}
                wallets={wallets}
                onChoose={start}
                onShowCode={() => start(null)}
              />
            ) : view.name === "code" ? (
              <>
                <DialogHeader>
                  <DialogBack onClick={() => show({ name: "choose" })} />
                  <DialogTitle tabIndex={-1} className="outline-hidden">
                    {view.wallet
                      ? `Scan with ${view.wallet.name}`
                      : "Scan with your phone"}
                  </DialogTitle>
                </DialogHeader>
                <DialogBody className="items-center pb-6 text-center">
                  <ConnectCode link={link} appName={appName} />
                  <p className="max-w-72 text-[15px]/5 font-medium text-balance text-muted-foreground">
                    {view.wallet
                      ? `Open ${view.wallet.name} on your phone, and scan this code there.`
                      : "Any wallet with TON Connect can read this code."}
                  </p>
                </DialogBody>
              </>
            ) : view.name === "opening" ? (
              <>
                <DialogHeader />
                <DialogBody>
                  <RequestStatus
                    loading
                    media={
                      <AppIcon
                        size="lg"
                        name={view.wallet.name}
                        src={view.wallet.icon}
                      />
                    }
                    title={`Continue in ${view.wallet.name}`}
                  >
                    It opens by itself. Connect there, then come back here.
                  </RequestStatus>
                </DialogBody>
                <DialogFooter>
                  <Button
                    variant="secondary"
                    className="px-3"
                    onClick={() => start(view.wallet, true)}
                  >
                    Show a QR code
                  </Button>
                  <Button className="px-3" onClick={() => start(view.wallet)}>
                    Open again
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <>
                <DialogHeader />
                <DialogBody>
                  <RequestStatus
                    media={<RequestStatusIcon />}
                    title="Not connected"
                  >
                    You declined in {view.wallet?.name ?? "your wallet"}. This site learned
                    nothing about you.
                  </RequestStatus>
                </DialogBody>
                <DialogFooter>
                  <Button
                    variant="secondary"
                    className="px-3"
                    onClick={() => show({ name: "choose" })}
                  >
                    Other wallet
                  </Button>
                  <Button
                    className="px-3"
                    onClick={() => start(view.wallet ?? null, view.onPhone)}
                  >
                    Try again
                  </Button>
                </DialogFooter>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

/**
 * On a phone, a list of apps that open. On a computer, what is installed beside
 * a code for the phone, since that is where most wallets are.
 */
function ChooseView({
  appName,
  link,
  wallets,
  onChoose,
  onShowCode,
}: {
  appName: string
  link: string
  wallets: ConnectableWallet[]
  onChoose: (wallet: ConnectableWallet, onPhone?: boolean) => void
  onShowCode: () => void
}) {
  const telegram = wallets.filter(({ inTelegram }) => inTelegram)
  const apps = wallets.filter(({ inTelegram }) => !inTelegram)
  const installed = wallets.filter(({ installed }) => installed)
  const others = wallets.filter(({ installed }) => !installed)

  return (
    <>
      <DialogHeader>
        <DialogTitle tabIndex={-1} className="outline-hidden">
          Connect a wallet
        </DialogTitle>
      </DialogHeader>
      <DialogBody className="@2xl:hidden">
        {telegram.length > 0 && (
          <WalletOptions>
            {telegram.map((wallet) => (
              <WalletOption
                key={wallet.name}
                name={wallet.name}
                icon={wallet.icon}
                note="In Telegram, nothing to install"
                onClick={() => onChoose(wallet)}
              />
            ))}
          </WalletOptions>
        )}
        <WalletOptions label={telegram.length > 0 && "Other wallets"}>
          {apps.map((wallet) => (
            <WalletOption
              key={wallet.name}
              name={wallet.name}
              icon={wallet.icon}
              note={wallet.installed ? "Installed" : "Opens the app"}
              onClick={() => onChoose(wallet)}
            />
          ))}
        </WalletOptions>
      </DialogBody>
      <DialogFooter className="@2xl:hidden">
        <Button variant="secondary" onClick={onShowCode}>
          Show a QR code
        </Button>
      </DialogFooter>
      <DialogBody className="hidden pb-6 @2xl:grid @2xl:grid-cols-2 @2xl:px-6">
        <div className="flex min-w-0 flex-col gap-4">
          {installed.length > 0 && (
            <WalletOptions label="On this computer">
              {installed.map((wallet) => (
                <WalletOption
                  key={wallet.name}
                  name={wallet.name}
                  icon={wallet.icon}
                  note="Installed"
                  onClick={() => onChoose(wallet)}
                />
              ))}
            </WalletOptions>
          )}
          <WalletOptions label={installed.length > 0 && "Others"}>
            {others.map((wallet) => (
              <WalletOption
                key={wallet.name}
                name={wallet.name}
                icon={wallet.icon}
                note={wallet.inTelegram ? "Opens Telegram" : "On your phone"}
                onClick={() => onChoose(wallet, !wallet.inTelegram)}
              />
            ))}
          </WalletOptions>
        </div>
        <div className="flex min-w-0 flex-col items-center justify-center gap-4 rounded-[var(--radius-card,24px)] bg-card p-6 text-center text-card-foreground">
          <ConnectCode link={link} appName={appName} />
          <div className="flex flex-col gap-2">
            <h3 className="text-[17px]/5 font-bold">Scan with your phone</h3>
            <p className="max-w-65 text-[15px]/5 font-medium text-balance text-muted-foreground">
              Any wallet with TON Connect can read this code.
            </p>
          </div>
        </div>
      </DialogBody>
    </>
  )
}

function ConnectCode({ link, appName }: { link: string; appName: string }) {
  return (
    <QRCode value={link} aria-label="Code to connect a wallet">
      <AppIcon name={appName} className="size-12 rounded-[calc(var(--radius-row,18px)-4px)] text-xl/6" />
    </QRCode>
  )
}

function AccountMenu({
  ref,
  className,
  account: { address, wallet },
  container,
  onChange,
  onDisconnect,
}: {
  ref: React.Ref<HTMLButtonElement>
  className?: string
  account: ConnectedAccount
  container?: HTMLElement | null
  onChange: () => void
  onDisconnect: () => void
}) {
  const [copied, setCopied] = React.useState(false)

  return (
    <DropdownMenu onOpenChange={() => setCopied(false)}>
      <DropdownMenuTrigger asChild>
        <ConnectButton ref={ref} className={className} address={address} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={container}>
        <DropdownMenuItem
          // Stays open for a moment, to say that it is done.
          onSelect={async (event) => {
            event.preventDefault()
            try {
              await navigator.clipboard.writeText(address)
              setCopied(true)
            } catch {
              setCopied(false)
            }
          }}
        >
          {copied ? (
            <IconPlaceholder
              hugeicons="Tick02Icon"
              lucide="CheckIcon"
              tabler="IconCheck"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
              aria-hidden
            />
          ) : (
            <IconPlaceholder
              hugeicons="Copy01Icon"
              lucide="CopyIcon"
              tabler="IconCopy"
              phosphor="CopyIcon"
              remixicon="RiFileCopyLine"
              aria-hidden
            />
          )}
          <span role="status">{copied ? "Copied" : "Copy address"}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onChange}>
          <IconPlaceholder
            hugeicons="Wallet01Icon"
            lucide="WalletIcon"
            tabler="IconWallet"
            phosphor="WalletIcon"
            remixicon="RiWalletLine"
            aria-hidden
          />
          Change wallet
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          aria-label={`Disconnect ${wallet.name}`}
          onSelect={onDisconnect}
        >
          <IconPlaceholder
            hugeicons="Cancel01Icon"
            lucide="XIcon"
            tabler="IconX"
            phosphor="XIcon"
            remixicon="RiCloseLine"
            aria-hidden
          />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
