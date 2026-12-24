"use client"

import * as React from "react"

import { transferLink } from "@/registry/carat/lib/transfer-link"
import { Address } from "@/registry/carat/components/address"
import {
  AmountField,
  AmountInput,
} from "@/registry/carat/components/amount-input"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import { CopyButton } from "@/registry/carat/ui/copy-button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import { QRCode } from "@/registry/carat/ui/qr-code"
import {
  CopyField,
  Receive,
  ReceiveActions,
  ReceiveAmount,
  ReceiveAmountActions,
  ReceiveAmountNote,
  ReceiveAmountValue,
  ReceiveNote,
} from "@/registry/carat/components/receive"
import { IconPlaceholder } from "@/components/icon-placeholder"

// Not a real address, so nothing can be sent to it.
const address = "UQBcaratExampleAddressDoNotSendAnythingHere0x7Qe"

export function ReceiveShowcase() {
  return (
    <section aria-label="Receive" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Receive</h2>
      {["Light", "Dark"].map((mode) => (
        <Examples key={mode} mode={mode} />
      ))}
    </section>
  )
}

function Examples({ mode }: { mode: string }) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)

  return (
    <section
      ref={setContainer}
      aria-label={`Receive ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      <div>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm">Receive</Button>
          </DialogTrigger>
          <DialogContent container={container}>
            <DialogHeader>
              <DialogTitle>Receive</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <ReceiveGram container={container} />
            </DialogBody>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid gap-12 *:min-w-0 md:grid-cols-2 lg:grid-cols-3">
        <ReceiveGram container={container} />
        <TopUp />
        <Loading />
        <div dir="rtl" lang="fa">
          <Persian />
        </div>
      </div>
    </section>
  )
}

function Gram() {
  return (
    <Avatar size="lg">
      <AvatarFallback>G</AvatarFallback>
    </Avatar>
  )
}

function ShareIcon() {
  return (
    <IconPlaceholder
      hugeicons="Share08Icon"
      lucide="Share2Icon"
      tabler="IconShare"
      phosphor="ShareNetworkIcon"
      remixicon="RiShareLine"
      aria-hidden
    />
  )
}

function PlusIcon() {
  return (
    <IconPlaceholder
      hugeicons="PlusSignIcon"
      lucide="PlusIcon"
      tabler="IconPlus"
      phosphor="PlusIcon"
      remixicon="RiAddLine"
      aria-hidden
    />
  )
}

function EditIcon() {
  return (
    <IconPlaceholder
      hugeicons="PencilEdit02Icon"
      lucide="PencilIcon"
      tabler="IconPencil"
      phosphor="PencilSimpleIcon"
      remixicon="RiPencilLine"
      aria-hidden
    />
  )
}

function ReceiveGram({ container }: { container: HTMLElement | null }) {
  const [amount, setAmount] = React.useState("")

  return (
    <Receive>
      <QRCode
        aria-label="QR code of your address"
        value={transferLink({ address, amount })}
      >
        <Gram />
      </QRCode>
      {amount ? (
        <ReceiveAmount>
          <ReceiveAmountValue value={amount} symbol="GRAM" />
          <ReceiveAmountNote>
            ≈{" "}
            {(Number(amount) / 2).toLocaleString("en", {
              style: "currency",
              currency: "USD",
            })}
          </ReceiveAmountNote>
          <ReceiveAmountActions>
            <AmountDialog
              container={container}
              amount={amount}
              onSave={setAmount}
            >
              <EditIcon />
              Change
            </AmountDialog>
            <Button size="sm" variant="secondary" onClick={() => setAmount("")}>
              Remove
            </Button>
          </ReceiveAmountActions>
        </ReceiveAmount>
      ) : (
        <AmountDialog container={container} amount="" onSave={setAmount}>
          <PlusIcon />
          Request an amount
        </AmountDialog>
      )}
      <Address address={address} />
      <ReceiveNote>
        Only tokens on TON. Anything sent from another network is lost.
      </ReceiveNote>
      <ReceiveActions>
        <Button variant="secondary">
          <ShareIcon />
          Share
        </Button>
        <CopyButton value={address}>Copy address</CopyButton>
      </ReceiveActions>
    </Receive>
  )
}

function AmountDialog({
  container,
  amount,
  onSave,
  children,
}: {
  container: HTMLElement | null
  amount: string
  onSave: (amount: string) => void
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState(amount)

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        setOpen(open)
        if (open) setDraft(amount)
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary">
          {children}
        </Button>
      </DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Request an amount</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <AmountField className="py-6">
            <AmountInput
              aria-label="Amount"
              value={draft}
              onValueChange={setDraft}
              symbol="GRAM"
            />
          </AmountField>
        </DialogBody>
        <DialogFooter>
          <Button
            disabled={!Number(draft)}
            onClick={() => {
              onSave(draft)
              setOpen(false)
            }}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function TopUp() {
  const comment = "483920"

  return (
    <Receive>
      <QRCode
        aria-label="QR code to top up"
        value={transferLink({ address, comment })}
      >
        <Gram />
      </QRCode>
      <CopyField
        label="Comment, required"
        copyLabel="Copy comment"
        value={comment}
      />
      <Address address={address} />
      <ReceiveNote>
        Send it with this comment. Without it, your top-up can’t be matched to
        you.
      </ReceiveNote>
      <ReceiveActions>
        <Button variant="secondary">
          <ShareIcon />
          Share
        </Button>
        <CopyButton value={address}>Copy address</CopyButton>
      </ReceiveActions>
    </Receive>
  )
}

function Loading() {
  return (
    <Receive>
      <QRCode />
      <Button size="sm" variant="secondary" disabled>
        <PlusIcon />
        Request an amount
      </Button>
      <Address />
      <ReceiveNote>
        Only tokens on TON. Anything sent from another network is lost.
      </ReceiveNote>
      <ReceiveActions>
        <Button variant="secondary" disabled>
          <ShareIcon />
          Share
        </Button>
        <CopyButton value="" disabled>
          Copy address
        </CopyButton>
      </ReceiveActions>
    </Receive>
  )
}

function Persian() {
  return (
    <Receive>
      <QRCode aria-label="کد QR آدرس شما" value={transferLink({ address })} />
      <Address address={address} label="آدرس شما" />
      <ReceiveNote>
        فقط توکن‌های شبکهٔ TON. هرچه از شبکهٔ دیگری بیاید از دست می‌رود.
      </ReceiveNote>
      <ReceiveActions>
        <Button variant="secondary">
          <ShareIcon />
          اشتراک
        </Button>
        <CopyButton value={address} copiedLabel="کپی شد">
          کپی آدرس
        </CopyButton>
      </ReceiveActions>
    </Receive>
  )
}
