"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Address } from "@/registry/carat/components/address"
import {
  AmountError,
  AmountField,
  AmountInput,
  AmountToggle,
} from "@/registry/carat/components/amount-input"
import {
  Recipient,
  RecipientAddress,
  RecipientContent,
  RecipientError,
  RecipientInput,
  RecipientList,
  RecipientName,
  RecipientSelected,
  RecipientTime,
} from "@/registry/carat/components/recipient"
import { TokenPicker } from "@/registry/carat/components/token-amount"
import {
  TransactionDetail,
  TransactionDetails,
  TransactionSummary,
  TransactionSummaryAmount,
} from "@/registry/carat/components/transactions"
import { formatAmount } from "@/registry/carat/lib/amount"
import { Alert, AlertDescription, AlertTitle } from "@/registry/carat/ui/alert"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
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
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/carat/ui/empty"
import { Input } from "@/registry/carat/ui/input"
import {
  PageHeader,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderStart,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"
import {
  Step,
  StepDescription,
  Steps,
  StepTitle,
} from "@/registry/carat/ui/steps"
import { IconPlaceholder } from "@/components/icon-placeholder"

type Person = {
  name: string
  address: string
  time?: string
  /** Exchanges keep everyone's money at one address, and go by the comment. */
  needsComment?: boolean
}

// Your data goes here. Not real addresses, so nothing can be sent to them.
const people: Person[] = [
  {
    name: "alex.ton",
    address: "UQBcaratExampleAddressDoNotSendAnythingHere0x7Qe",
    time: "Today",
  },
  {
    name: "maria.ton",
    address: "UQDcaratExampleAddressDoNotSendAnythingHere0k2Lm",
    time: "Yesterday",
  },
  {
    name: "Example Exchange",
    address: "EQCcaratExampleAddressDoNotSendAnythingHere0p9Rt",
    time: "18 December",
    needsComment: true,
  },
]
const tokens = {
  GRAM: { balance: 1204.5, price: 0.5, decimals: 9 },
  USDT: { balance: 540, price: 1, decimals: 6 },
}
const fee = 0.0055 // Always in GRAM.

type Symbol = keyof typeof tokens
type Draft = {
  recipient: Person | null
  symbol: Symbol
  /** In the token, whatever it was typed in. */
  amount: string
  comment: string
}

const short = (address: string) => `${address.slice(0, 4)}…${address.slice(-4)}`

// Good enough for an example. Real amounts need a decimal library. Rounds down,
// so nobody is told they have more than they do.
const round = (amount: number, digits: number) =>
  String(Math.floor(amount * 10 ** digits + 1e-6) / 10 ** digits)
const dollars = (amount: number) =>
  amount.toLocaleString("en", { style: "currency", currency: "USD" })

/** Asks your server whose name or address it is. Null when nobody's. */
async function findPerson(text: string): Promise<Person | null> {
  await new Promise((resolve) => setTimeout(resolve, 600))
  const known = people.find(
    ({ name, address }) =>
      name.toLowerCase() === text.toLowerCase() || address === text
  )
  if (known) return known
  return isAddress(text) ? { name: short(text), address: text } : null
}
const isAddress = (text: string) => /^[\w-]{48}$/.test(text)
const isComplete = (text: string) => isAddress(text) || /\.ton$/i.test(text)

type SendProps = {
  /** From a link or a scanned code, for example. */
  defaultValue?: Partial<Draft>
  /** Closes the page or the dialog. Sending goes on without it. */
  onClose?: () => void
  /** Opens the transaction once it is sent. */
  onDetails?: () => void
  /** Where the token menu renders. The end of the body by default. */
  container?: HTMLElement | null
}

const InDialog = React.createContext(false)

/** On a phone, a page of its own. */
export function SendPage({ className, ...props }: SendProps & { className?: string }) {
  return (
    <div className={cn("flex min-h-svh flex-col bg-background", className)}>
      <SendSteps {...props} />
    </div>
  )
}

/** On a website, a window over the page. */
export function SendDialog({
  open,
  onOpenChange,
  ...props
}: Omit<SendProps, "onClose"> & {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent container={props.container} aria-describedby={undefined}>
        <InDialog.Provider value={true}>
          <SendSteps {...props} onClose={() => onOpenChange(false)} />
        </InDialog.Provider>
      </DialogContent>
    </Dialog>
  )
}

function SendSteps({ defaultValue, onClose, onDetails, container }: SendProps) {
  const [draft, setDraft] = React.useState<Draft>({
    recipient: null,
    symbol: "GRAM",
    amount: "",
    comment: "",
    ...defaultValue,
  })
  const [step, setStep] = React.useState<
    "recipient" | "amount" | "review" | "progress"
  >(draft.recipient ? "amount" : "recipient")

  if (step === "recipient" || !draft.recipient)
    return (
      <RecipientStep
        onClose={onClose}
        onChoose={(recipient) => {
          setDraft({ ...draft, recipient })
          setStep("amount")
        }}
      />
    )
  const parts = { draft, recipient: draft.recipient, onClose }

  if (step === "amount")
    return (
      <AmountStep
        {...parts}
        container={container}
        onChange={(change) => setDraft({ ...draft, ...change })}
        onBack={() => setStep("recipient")}
        onContinue={() => setStep("review")}
      />
    )
  if (step === "review")
    return (
      <ReviewStep
        {...parts}
        onBack={() => setStep("amount")}
        onSend={() => setStep("progress")}
      />
    )
  return <ProgressStep {...parts} onDetails={onDetails} />
}

/** The same step looks right in a page and in a dialog. */
function Frame({
  title,
  onBack,
  focusTitle = false,
  footer,
  children,
}: {
  title: string
  onBack?: () => void
  /**
   * Moves the focus off the button of the last step, which is often in the same
   * place. Otherwise pressing Enter twice would send right away.
   */
  focusTitle?: boolean
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  const inDialog = React.useContext(InDialog)
  const titleRef = React.useRef<HTMLHeadingElement>(null)

  React.useEffect(() => {
    if (focusTitle) titleRef.current?.focus()
  }, [focusTitle])

  if (inDialog)
    return (
      <>
        <DialogHeader>
          {onBack && <DialogBack onClick={onBack} />}
          <DialogTitle ref={titleRef} tabIndex={-1} className="outline-hidden">
            {title}
          </DialogTitle>
        </DialogHeader>
        <DialogBody>{children}</DialogBody>
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </>
    )

  return (
    <>
      <PageHeader>
        {onBack && (
          <PageHeaderStart>
            <PageHeaderBack onClick={onBack} />
          </PageHeaderStart>
        )}
        <PageHeaderContent>
          <PageHeaderTitle ref={titleRef} tabIndex={-1} className="outline-hidden">
            {title}
          </PageHeaderTitle>
        </PageHeaderContent>
      </PageHeader>
      <div className="mx-auto flex w-full max-w-md grow flex-col gap-4 px-4 pt-2">
        {children}
      </div>
      {footer && (
        <div className="sticky bottom-0 mx-auto flex w-full max-w-md gap-2 bg-background px-4 pt-4 pb-[max(1rem,var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] *:min-w-0 *:flex-1">
          {footer}
        </div>
      )}
    </>
  )
}

function RecipientStep({
  onChoose,
  onClose,
}: {
  onChoose: (person: Person) => void
  onClose?: () => void
}) {
  const [text, setText] = React.useState("")
  const [state, setState] = React.useState<"idle" | "checking" | "none">("idle")
  // Only the answer about the latest text counts.
  const latest = React.useRef("")
  const inDialog = React.useContext(InDialog)
  const id = React.useId()

  const look = async (next: string, isDone = isComplete(next)) => {
    setText(next)
    latest.current = next
    if (!isDone) return setState("idle")
    setState("checking")
    const person = await findPerson(next)
    if (latest.current !== next) return
    if (person) onChoose(person)
    else setState("none")
  }

  // Nobody is waiting for the answer any more.
  React.useEffect(
    () => () => {
      latest.current = "\0"
    },
    []
  )

  return (
    <Frame title="Send" onBack={inDialog ? undefined : onClose}>
      <div className="flex flex-col gap-2">
        <RecipientInput
          aria-label="Address or name"
          placeholder="Address or .ton name"
          aria-invalid={state === "none"}
          aria-describedby={id}
          value={text}
          checking={state === "checking"}
          onValueChange={(next) => look(next)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && text) look(text, true)
          }}
          onScan={() => {
            // Open the scanner of Telegram or of the phone here.
          }}
        />
        <RecipientError id={id}>
          {state === "none" &&
            (isAddress(text)
              ? "This is not an address on TON."
              : "No wallet has this name. Check the spelling.")}
        </RecipientError>
      </div>
      <RecipientList label="Recent">
        {people.map((person) => (
          <Recipient key={person.address} onClick={() => onChoose(person)}>
            <Person person={person} />
            <RecipientTime>{person.time}</RecipientTime>
          </Recipient>
        ))}
      </RecipientList>
    </Frame>
  )
}

function Person({ person }: { person: Person }) {
  return (
    <>
      <Avatar aria-hidden>
        <AvatarFallback>{person.name[0].toUpperCase()}</AvatarFallback>
      </Avatar>
      <RecipientContent>
        <RecipientName>{person.name}</RecipientName>
        <RecipientAddress>{short(person.address)}</RecipientAddress>
      </RecipientContent>
    </>
  )
}

function AmountStep({
  draft: { symbol, amount, comment },
  recipient,
  container,
  onChange,
  onBack,
  onContinue,
}: {
  draft: Draft
  recipient: Person
  container?: HTMLElement | null
  onChange: (change: Partial<Draft>) => void
  onBack: () => void
  onContinue: () => void
}) {
  const { balance, price, decimals } = tokens[symbol]
  // The text is kept while it is typed in dollars, or it would change by itself.
  const [typed, setTyped] = React.useState<string | null>(null)
  const id = React.useId()

  // The fee is paid in GRAM, so sending all of it would leave none for that.
  const max = symbol === "GRAM" ? balance - fee : balance
  const isTooMuch = Number(amount) > max
  const needsComment = recipient.needsComment && !comment.trim()

  return (
    <Frame
      title="Send"
      onBack={onBack}
      footer={
        <Button
          size="lg"
          disabled={!Number(amount) || isTooMuch || needsComment}
          onClick={onContinue}
        >
          Continue
        </Button>
      }
    >
      <RecipientSelected onClear={onBack}>
        <Person person={recipient} />
      </RecipientSelected>
      <AmountField className="py-6">
        <AmountInput
          autoFocus
          aria-label="Amount"
          aria-invalid={isTooMuch}
          aria-describedby={`${id}-error`}
          value={typed ?? amount}
          decimals={typed === null ? decimals : 2}
          symbol={typed === null ? symbol : "USD"}
          onValueChange={(next) => {
            if (typed === null) return onChange({ amount: next })
            setTyped(next)
            onChange({ amount: next && round(Number(next) / price, 6) })
          }}
        />
        <AmountToggle
          aria-label={typed === null ? "Type in dollars" : `Type in ${symbol}`}
          onClick={() =>
            setTyped(
              typed === null ? amount && round(Number(amount) * price, 2) : null
            )
          }
        >
          ≈{" "}
          {typed === null
            ? dollars(Number(amount) * price)
            : `${formatAmount(amount || "0")} ${symbol}`}
        </AmountToggle>
        <AmountError id={`${id}-error`}>
          {isTooMuch &&
            (Number(amount) > balance
              ? `You have ${formatAmount(String(balance))} ${symbol}.`
              : `Leave ${fee} GRAM for the network fee.`)}
        </AmountError>
      </AmountField>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <TokenPicker aria-label={`Token: ${symbol}`}>
              <Avatar size="sm">
                <AvatarFallback>{symbol[0]}</AvatarFallback>
              </Avatar>
              {symbol}
            </TokenPicker>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" container={container}>
            <DropdownMenuRadioGroup
              value={symbol}
              onValueChange={(next) => {
                setTyped(null)
                onChange({ symbol: next as Symbol, amount: "" })
              }}
            >
              {Object.keys(tokens).map((symbol) => (
                <DropdownMenuRadioItem key={symbol} value={symbol}>
                  {symbol}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          size="sm"
          variant="soft"
          onClick={() => {
            setTyped(null)
            onChange({ amount: round(max, 4) })
          }}
        >
          Max: {formatAmount(round(max, 2))}
        </Button>
      </div>
      {recipient.needsComment && (
        <Alert variant="warning">
          <AlertTitle>An exchange needs a comment</AlertTitle>
          <AlertDescription>
            Copy it from the exchange. Without it, they cannot tell that the
            money is yours.
          </AlertDescription>
        </Alert>
      )}
      <Input
        aria-label="Comment"
        placeholder={
          recipient.needsComment
            ? "Comment from the exchange"
            : "Comment, anyone can read it"
        }
        required={recipient.needsComment}
        value={comment}
        onChange={(event) => onChange({ comment: event.target.value })}
      />
    </Frame>
  )
}

function ReviewStep({
  draft: { symbol, amount, comment },
  recipient,
  onBack,
  onSend,
}: {
  draft: Draft
  recipient: Person
  onBack: () => void
  onSend: () => void
}) {
  const { balance, price } = tokens[symbol]
  const total = `${formatAmount(amount)} ${symbol}`
  const left = balance - Number(amount) - (symbol === "GRAM" ? fee : 0)

  return (
    <Frame
      focusTitle
      title="Check and send"
      onBack={onBack}
      footer={
        <Button size="lg" onClick={onSend}>
          <span className="min-w-0 truncate">Send {total}</span>
        </Button>
      }
    >
      <TransactionSummary>
        <TransactionSummaryAmount value={amount} symbol={symbol} />≈{" "}
        {dollars(Number(amount) * price)}
      </TransactionSummary>
      <Address address={recipient.address} label={`To ${recipient.name}`} />
      <TransactionDetails>
        <TransactionDetail label="Network fee">≈ {fee} GRAM</TransactionDetail>
        {comment.trim() && (
          <TransactionDetail label="Comment">{comment.trim()}</TransactionDetail>
        )}
        <TransactionDetail label="You will have">
          {formatAmount(round(Math.max(left, 0), 2))} {symbol}
        </TransactionDetail>
      </TransactionDetails>
    </Frame>
  )
}

function ProgressStep({
  draft: { symbol, amount },
  recipient,
  onClose,
  onDetails,
}: {
  draft: Draft
  recipient: Person
  onClose?: () => void
  onDetails?: () => void
}) {
  const [isSent, setSent] = React.useState(false)
  const [time] = React.useState(() =>
    new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    })
  )

  // Ask the wallet to sign, then follow the transaction here.
  React.useEffect(() => {
    const timer = setTimeout(() => setSent(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  if (isSent)
    return (
      <Frame
        key="sent"
        focusTitle
        title="Sent"
        footer={
          <>
            {onDetails && (
              <Button size="lg" variant="secondary" onClick={onDetails}>
                Details
              </Button>
            )}
            <Button size="lg" onClick={onClose}>
              Done
            </Button>
          </>
        }
      >
        <div className="@container flex grow flex-col items-center justify-center gap-4 py-8 text-center">
          <EmptyMedia className="bg-[var(--success-soft,var(--secondary))] text-[color:var(--success,var(--foreground))]">
            <IconPlaceholder
              hugeicons="Tick02Icon"
              lucide="CheckIcon"
              tabler="IconCheck"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
            />
          </EmptyMedia>
          <TransactionSummaryAmount value={amount} symbol={symbol} />
          <EmptyDescription>Sent to {recipient.name} in 8 seconds</EmptyDescription>
        </div>
      </Frame>
    )

  return (
    <Frame
      key="sending"
      focusTitle
      title="Sending"
      footer={
        <Button size="lg" variant="secondary" onClick={onClose}>
          Close, it goes on by itself
        </Button>
      }
    >
      <div className="flex grow flex-col items-center justify-center gap-8 py-6">
        <EmptyHeader className="@container w-full items-center text-center">
          <EmptyTitle className="contents">
            <TransactionSummaryAmount value={amount} symbol={symbol} />
          </EmptyTitle>
          <EmptyDescription>to {recipient.name}</EmptyDescription>
        </EmptyHeader>
        <Steps className="w-auto">
          <Step status="done">
            <StepTitle>Signed</StepTitle>
            <StepDescription>{time}</StepDescription>
          </Step>
          <Step status="working">
            <StepTitle>Confirming</StepTitle>
            <StepDescription>Usually takes 10 seconds</StepDescription>
          </Step>
          <Step>
            <StepTitle>Received by {recipient.name}</StepTitle>
          </Step>
        </Steps>
      </div>
    </Frame>
  )
}
