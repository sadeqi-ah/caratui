import * as React from "react"

import { Token } from "@/components/item-showcase"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/carat/ui/alert-dialog"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBack,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import { Input } from "@/registry/carat/ui/input"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemTitle,
} from "@/registry/carat/ui/item"

export function DialogShowcase() {
  return (
    <section aria-label="Dialog" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Dialog</h2>
      {["Light", "Dark"].map((mode) => (
        <Examples key={mode} mode={mode} />
      ))}
    </section>
  )
}

function Examples({ mode }: { mode: string }) {
  // Dialogs render here instead of in the body, to get the colors of the mode.
  const [container, setContainer] = React.useState<HTMLElement | null>(null)

  return (
    <section
      ref={setContainer}
      aria-label={`Dialog ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      <div className="flex flex-wrap gap-3">
        <Transfer container={container} />
        <ChooseToken container={container} />
        <Terms container={container} />
        <RemoveWallet container={container} />
        <Offline container={container} />
        <Persian container={container} />
      </div>
    </section>
  )
}

type ExampleProps = { container: HTMLElement | null }

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Item>
      <ItemContent>
        <ItemTitle>{label}</ItemTitle>
      </ItemContent>
      <ItemActions>{value}</ItemActions>
    </Item>
  )
}

function Transfer({ container }: ExampleProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Confirm transfer</Button>
      </DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Confirm transfer</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="flex flex-col items-center gap-1 pb-2">
            <span className="text-[30px]/[38px] font-extrabold">
              12.50 GRAM
            </span>
            <span className="text-[15px]/5 font-medium text-muted-foreground">
              $6.25
            </span>
          </div>
          <ItemGroup>
            <Row label="To" value="bob.ton" />
            <Row label="Network fee" value="0.05 GRAM" />
            <Row label="Total" value="12.55 GRAM" />
          </ItemGroup>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Send</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const tokens = [
  { name: "Gram", symbol: "GRAM", amount: "1,204.50", fiat: "$602.25" },
  { name: "Tether", symbol: "USDT", amount: "350.00", fiat: "$350.00" },
  { name: "Notcoin", symbol: "NOT", amount: "9,800", fiat: "$4.10" },
]

function ChooseToken({ container }: ExampleProps) {
  const [search, setSearch] = React.useState("")
  const found = tokens.filter(({ name, symbol }) =>
    `${name} ${symbol}`.toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <Dialog onOpenChange={(open) => open && setSearch("")}>
      <DialogTrigger asChild>
        <Button variant="secondary">Choose a token</Button>
      </DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogClose asChild>
            <DialogBack />
          </DialogClose>
          <DialogTitle>Choose a token</DialogTitle>
          <DialogDescription>To send</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Input
            type="search"
            aria-label="Search tokens"
            placeholder="Search tokens"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {found.length > 0 ? (
            <ItemGroup>
              {found.map((token) => (
                <Token key={token.symbol} {...token} />
              ))}
            </ItemGroup>
          ) : (
            <p className="py-6 text-center text-[15px]/5 font-medium text-muted-foreground">
              No tokens found
            </p>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

function Terms({ container }: ExampleProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Long content</Button>
      </DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Recent transfers</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <ItemGroup>
            {Array.from({ length: 24 }, (_, index) => (
              <Row
                key={index}
                label={`Transfer ${index + 1}`}
                value={`${index + 1}.00 GRAM`}
              />
            ))}
          </ItemGroup>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function RemoveWallet({ container }: ExampleProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Remove wallet</Button>
      </AlertDialogTrigger>
      <AlertDialogContent container={container}>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this wallet?</AlertDialogTitle>
          <AlertDialogDescription>
            Without your 24 words you will lose access to it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Remove</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function Offline({ container }: ExampleProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="secondary">One answer</Button>
      </AlertDialogTrigger>
      <AlertDialogContent container={container}>
        <AlertDialogHeader>
          <AlertDialogTitle>You are offline</AlertDialogTitle>
          <AlertDialogDescription>
            Connect to the internet and try again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="default">OK</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function Persian({ container }: ExampleProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" lang="fa">
          راست به چپ
        </Button>
      </DialogTrigger>
      <DialogContent
        container={container}
        dir="rtl"
        lang="fa"
        closeLabel="بستن"
      >
        <DialogHeader>
          <DialogClose asChild>
            <DialogBack aria-label="بازگشت" />
          </DialogClose>
          <DialogTitle>تأیید انتقال</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <ItemGroup>
            <Row label="گیرنده" value="bob.ton" />
            <Row label="کارمزد شبکه" value="۰٫۰۵ گرم" />
          </ItemGroup>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">انصراف</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>ارسال</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
