"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { AppIcon } from "@/registry/carat/components/app-icon"
import {
  RequestApp,
  RequestChange,
  RequestChanges,
  RequestFrom,
  RequestMessage,
  RequestPermission,
  RequestPermissions,
  RequestStatus,
  RequestStatusIcon,
  useRequestFocus,
} from "@/registry/carat/components/app-request"
import {
  RecipientAddress,
  RecipientContent,
  RecipientName,
} from "@/registry/carat/components/recipient"
import { TimeLeft, useTimeLeft } from "@/registry/carat/components/time-left"
import {
  TransactionDetail,
  TransactionDetails,
} from "@/registry/carat/components/transactions"
import { Alert, AlertDescription, AlertTitle } from "@/registry/carat/ui/alert"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/carat/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/registry/carat/ui/empty"
import {
  PageHeader,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderStart,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"
import { Spinner } from "@/registry/carat/ui/spinner"

export type RequestingApp = {
  name: string
  /** Where the request really came from, not what the app says. */
  site: string
  icon?: string
  /** The site this one copies, or null when it is only known to be bad. */
  copies?: string | null
}

export type WalletAccount = { name: string; address: string; balance: string }

export type RequestedChange = {
  token: string
  icon?: string
  /** With its sign and symbol, such as "−125.5 GRAM". */
  amount: string
  value: string
  incoming?: boolean
  label?: string
}

export type RequestedTransfer = {
  name?: string
  address: string
  amount: string
  /** Nothing was sent there before. */
  isNew?: boolean
}

/** What a test run of the transaction says that it does. */
export type RequestPreview = {
  changes: RequestedChange[]
  /** For a request that pays more than one address. */
  transfers?: RequestedTransfer[]
  /** Null when nobody can tell. */
  fee: string | null
  to?: string
  /**
   * - drain: a lot leaves and nothing comes back.
   * - unknown: the test run could not tell everything.
   * - fee: there is not enough GRAM to pay for it.
   */
  problem?: "drain" | "unknown" | "fee"
  /** More about the problem, such as how much is missing. */
  problemText?: string
}

const short = (address: string) => `${address.slice(0, 4)}…${address.slice(-4)}`

type RequestProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  app: RequestingApp
  /** Without an answer it counts as declined. */
  onDecline?: () => void
  /** Goes back to the app once it is signed. */
  onReturn?: () => void
  container?: HTMLElement | null
}

/** An app asks to connect for the first time. */
export function ConnectRequest({
  open,
  onOpenChange,
  app,
  accounts,
  onConnect,
  onDecline,
  container,
}: Omit<RequestProps, "onReturn"> & {
  /** The first one is chosen. */
  accounts: WalletAccount[]
  onConnect: (account: WalletAccount) => void
}) {
  const focusProps = useRequestFocus("ask")
  const [chosen, setChosen] = React.useState(accounts[0].address)
  const account =
    accounts.find(({ address }) => address === chosen) ?? accounts[0]
  const isFake = app.copies !== undefined

  const decline = () => {
    onDecline?.()
    onOpenChange(false)
  }
  const connect = () => {
    onConnect(account)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && decline()}>
      <DialogContent {...focusProps} container={container}>
        <DialogHeader />
        <DialogBody className="gap-3">
          <RequestApp
            name={app.name}
            icon={app.icon}
            site={app.site}
            dangerous={isFake}
          >
            Connect to {app.name}
          </RequestApp>
          {isFake ? (
            <Alert variant="destructive">
              <AlertTitle>This may be a fake site</AlertTitle>
              <AlertDescription>
                {app.copies
                  ? `It uses the name of ${app.name}, which is at ${app.copies}. `
                  : "Others have reported it. "}
                Sites like this take everything.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <RequestPermissions>
                <RequestPermission>
                  See your address, balance and history
                </RequestPermission>
                <RequestPermission>
                  Ask you to sign. You decide each time
                </RequestPermission>
                <RequestPermission allowed={false}>
                  Never move money by itself
                </RequestPermission>
              </RequestPermissions>
              <section className="flex flex-col gap-2">
                <h3 className="px-4 pt-1 text-[13px]/[18px] font-bold text-muted-foreground">
                  With this wallet
                </h3>
                <div className="flex min-w-0 items-center gap-3 rounded-[var(--radius-card,24px)] bg-card px-4 py-3 text-card-foreground">
                  <Avatar aria-hidden>
                    <AvatarFallback>{account.name[0]}</AvatarFallback>
                  </Avatar>
                  <RecipientContent>
                    <RecipientName>{account.name}</RecipientName>
                    {/* Half of a balance reads as another one. */}
                    <RecipientAddress className="whitespace-normal">
                      {short(account.address)}, {account.balance}
                    </RecipientAddress>
                  </RecipientContent>
                  {accounts.length > 1 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="-me-2 px-3 text-[color:var(--link,var(--primary))]"
                        >
                          Change
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" container={container}>
                        <DropdownMenuRadioGroup
                          value={account.address}
                          onValueChange={setChosen}
                        >
                          {accounts.map(({ name, address }) => (
                            <DropdownMenuRadioItem key={address} value={address}>
                              {name}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </section>
            </>
          )}
        </DialogBody>
        <DialogFooter>
          {isFake ? (
            <>
              <Button variant="secondary" className="px-3" onClick={connect}>
                Connect anyway
              </Button>
              <Button className="px-3" onClick={decline}>
                Leave
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" className="px-3" onClick={decline}>
                Cancel
              </Button>
              <Button className="px-3" onClick={connect}>
                Connect
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** An app asks to sign a transaction. */
export function TransactionRequest({
  open,
  onOpenChange,
  app,
  preview,
  until,
  onConfirm,
  onDecline,
  onGetFee,
  onReturn,
  container,
}: RequestProps & {
  /** Leave it out while the test run is going. */
  preview?: RequestPreview
  /** When the request ends, in milliseconds. TON Connect calls it validUntil. */
  until?: number
  /** Ask for the passcode, then sign and send. Reject when it did not work. */
  onConfirm: () => Promise<void>
  /** Opens a page to buy or receive GRAM. */
  onGetFee?: () => void
}) {
  const [status, setStatus] = React.useState<
    "ask" | "signing" | "sent" | "failed"
  >("ask")
  const hasEnded = useTimeLeft(until) === 0 && status === "ask"
  const step = status === "sent" ? "sent" : hasEnded ? "ended" : "ask"
  const focusProps = useRequestFocus(step)
  const problem = preview?.problem

  const close = () => {
    if (status === "ask" || status === "failed") onDecline?.()
    onOpenChange(false)
  }
  const confirm = async () => {
    setStatus("signing")
    try {
      await onConfirm()
      setStatus("sent")
    } catch {
      setStatus("failed")
    }
  }

  const decline = (
    <Button
      variant={problem === "drain" ? "default" : "secondary"}
      className="px-3"
      disabled={status === "signing"}
      onClick={close}
    >
      Decline
    </Button>
  )

  return (
    <Dialog
      open={open}
      // Once it is signed there is no way back, so the window waits too.
      onOpenChange={(next) => !next && status !== "signing" && close()}
    >
      <DialogContent
        {...focusProps}
        container={container}
        {...(step === "ask" && { "aria-describedby": undefined })}
        onAnimationEnd={(event) => {
          if (event.currentTarget.dataset.state === "closed") setStatus("ask")
        }}
      >
        {step === "sent" ? (
          <>
            <DialogHeader />
            <DialogBody>
              <RequestStatus
                media={<RequestStatusIcon variant="success" />}
                title="Sent"
              >
                {app.name} has it now. It arrives in about 10 seconds.
              </RequestStatus>
            </DialogBody>
            <DialogFooter>
              <Button variant="secondary" className="px-3" onClick={close}>
                Stay here
              </Button>
              {onReturn && (
                <Button className="px-3" onClick={onReturn}>
                  Back to the app
                </Button>
              )}
            </DialogFooter>
          </>
        ) : step === "ended" ? (
          <>
            <DialogHeader />
            <DialogBody>
              <RequestStatus
                media={<RequestStatusIcon variant="warning" />}
                title="The time ran out"
              >
                Nothing was sent. Go back to {app.name} and ask again.
              </RequestStatus>
            </DialogBody>
            <DialogFooter>
              <Button variant="secondary" onClick={close}>
                Close
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle tabIndex={-1} className="outline-hidden">
                Confirm
              </DialogTitle>
            </DialogHeader>
            <DialogBody className="gap-3" aria-busy={!preview || undefined}>
              <RequestFrom
                name={app.name}
                icon={app.icon}
                site={app.site}
                dangerous={problem === "drain"}
              />
              {preview ? (
                <Preview preview={preview} until={until} />
              ) : (
                <>
                  <RequestChanges aria-hidden>
                    <RequestChange loading />
                    <RequestChange loading />
                  </RequestChanges>
                  <p className="flex items-center justify-center gap-2 py-1 text-[15px]/5 font-medium text-muted-foreground">
                    <Spinner aria-hidden />
                    Working out what this does
                  </p>
                </>
              )}
              {status === "failed" && (
                <Alert variant="destructive">
                  <AlertTitle>It was not sent</AlertTitle>
                  <AlertDescription>
                    Your money is still here. Try again.
                  </AlertDescription>
                </Alert>
              )}
            </DialogBody>
            <DialogFooter>
              {problem === "drain" ? (
                <>
                  <Button
                    variant="secondary"
                    className="px-3"
                    loading={status === "signing"}
                    onClick={confirm}
                  >
                    Send anyway
                  </Button>
                  {decline}
                </>
              ) : (
                <>
                  {decline}
                  {problem === "fee" ? (
                    <Button className="px-3" onClick={onGetFee}>
                      Get GRAM
                    </Button>
                  ) : (
                    <Button
                      className="px-3"
                      disabled={!preview}
                      loading={status === "signing"}
                      onClick={confirm}
                    >
                      Confirm
                    </Button>
                  )}
                </>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Preview({
  preview: { changes, transfers = [], fee, to, problem, problemText },
  until,
}: {
  preview: RequestPreview
  until?: number
}) {
  const feeAlert = problem === "fee" && (
    <Alert variant="destructive">
      <AlertTitle>Not enough GRAM for the fee</AlertTitle>
      {problemText && <AlertDescription>{problemText}</AlertDescription>}
    </Alert>
  )

  return (
    <>
      {problem === "drain" && (
        <Alert variant="destructive">
          <AlertTitle>You get nothing back</AlertTitle>
          <AlertDescription>
            {problemText ?? "This sends almost everything you have."}
          </AlertDescription>
        </Alert>
      )}
      {problem === "unknown" && (
        <Alert variant="warning">
          <AlertTitle>We can’t tell what this does</AlertTitle>
          <AlertDescription>
            {problemText ??
              "More may leave your wallet than you see here. Confirm only if you trust this app."}
          </AlertDescription>
        </Alert>
      )}
      <RequestChanges>
        {changes.map((change) => (
          <RequestChange
            key={`${change.token} ${change.amount}`}
            {...change}
            label={
              change.label ??
              (change.incoming
                ? "You get at least"
                : problem === "unknown"
                  ? "You pay at least"
                  : "You pay")
            }
          />
        ))}
      </RequestChanges>
      {transfers.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="px-4 pt-1 text-[13px]/[18px] font-bold text-muted-foreground">
            {transfers.length} transfers, all or none
          </h3>
          <ul className="flex flex-col rounded-[var(--radius-card,24px)] bg-card py-1.5 text-card-foreground">
            {transfers.map(({ name, address, amount, isNew }) => (
              <li
                key={address}
                className="flex min-h-15 min-w-0 items-center gap-3 px-4 py-2"
              >
                <Avatar aria-hidden>
                  <AvatarFallback>
                    {(name ?? address.slice(2)).charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <RecipientContent>
                  <RecipientName>{name ?? short(address)}</RecipientName>
                  {isNew ? (
                    <span className="text-[13px]/4 font-medium text-muted-foreground">
                      First time you send here
                    </span>
                  ) : (
                    <RecipientAddress>{short(address)}</RecipientAddress>
                  )}
                </RecipientContent>
                <bdi
                  dir="ltr"
                  className="shrink-0 text-[15px]/5 font-semibold tabular-nums"
                >
                  {amount}
                </bdi>
              </li>
            ))}
          </ul>
        </section>
      )}
      {feeAlert || (
        <TransactionDetails>
          <TransactionDetail label="Network fee">
            {fee ? `≈ ${fee}` : "Unknown"}
          </TransactionDetail>
          {to && (
            <TransactionDetail
              label="Goes to"
              copy={to}
              copyLabel="Copy the address"
            >
              {short(to)}
            </TransactionDetail>
          )}
          {until !== undefined && (
            <TransactionDetail label="Ends in">
              <TimeLeft until={until} />
            </TransactionDetail>
          )}
        </TransactionDetails>
      )}
    </>
  )
}

/** An app asks to sign a text, often to sign in. */
export function MessageRequest({
  open,
  onOpenChange,
  app,
  message,
  onSign,
  onDecline,
  container,
}: Omit<RequestProps, "onReturn"> & {
  message: string
  onSign: () => void
}) {
  const focusProps = useRequestFocus("ask")
  const decline = () => {
    onDecline?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && decline()}>
      <DialogContent {...focusProps} container={container}>
        <DialogHeader>
          <DialogTitle tabIndex={-1} className="outline-hidden">
            Sign a message
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="gap-3">
          <RequestFrom name={app.name} icon={app.icon} site={app.site} />
          <RequestMessage>{message}</RequestMessage>
          <DialogDescription className="px-1 text-[15px]/5 font-medium text-pretty">
            Signing proves that this wallet is yours. It costs nothing and sends
            nothing.
          </DialogDescription>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" className="px-3" onClick={decline}>
            Decline
          </Button>
          <Button
            className="px-3"
            onClick={() => {
              onSign()
              onOpenChange(false)
            }}
          >
            Sign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export type ConnectedApp = {
  name: string
  site: string
  icon?: string
  /** When it was last used. */
  time: string
}

/** The apps that know this wallet, as a page in its settings. */
export function ConnectedApps({
  className,
  apps,
  onDisconnect,
  onBack,
}: {
  className?: string
  apps: ConnectedApp[]
  onDisconnect: (app: ConnectedApp) => void
  onBack?: () => void
}) {
  const titleRef = React.useRef<HTMLHeadingElement>(null)

  return (
    <div className={cn("flex min-h-svh flex-col bg-background", className)}>
      <PageHeader>
        {onBack && (
          <PageHeaderStart>
            <PageHeaderBack onClick={onBack} />
          </PageHeaderStart>
        )}
        <PageHeaderContent>
          <PageHeaderTitle
            ref={titleRef}
            tabIndex={-1}
            className="outline-hidden"
          >
            Connected apps
          </PageHeaderTitle>
        </PageHeaderContent>
      </PageHeader>
      <div className="mx-auto flex w-full max-w-md grow flex-col gap-3 px-4 pt-2 pb-4">
        {apps.length === 0 ? (
          <Empty className="my-auto">
            <EmptyHeader>
              <EmptyTitle>No connected apps</EmptyTitle>
              <EmptyDescription>
                Apps that you connect this wallet to will be here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <ul className="flex flex-col rounded-[var(--radius-card,24px)] bg-card py-1.5 text-card-foreground">
              {apps.map((app) => (
                <li
                  key={app.site}
                  className="flex min-h-15 min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2"
                >
                  <AppIcon name={app.name} src={app.icon} />
                  <span className="flex min-w-0 flex-1 basis-18 flex-col gap-0.5">
                    <span
                      dir="auto"
                      className="truncate text-left rtl:text-right text-base/5 font-semibold"
                    >
                      {app.name}
                    </span>
                    <span className="text-[13px]/4 font-medium wrap-anywhere text-muted-foreground">
                      <bdi>{app.site}</bdi>, {app.time}
                    </span>
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="px-3"
                    aria-label={`Disconnect ${app.name}`}
                    onClick={() => {
                      onDisconnect(app)
                      // Its button goes away with the row.
                      titleRef.current?.focus()
                    }}
                  >
                    Disconnect
                  </Button>
                </li>
              ))}
            </ul>
            <p className="px-4 text-[13px]/4 font-medium text-pretty text-muted-foreground">
              These can see your address and ask you to sign. Without you they
              can do nothing.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
