"use client"

import * as React from "react"

import { Address } from "@/registry/carat/components/address"
import {
  Transaction,
  TransactionAmount,
  TransactionAmounts,
  TransactionComment,
  TransactionContent,
  TransactionDescription,
  TransactionDetail,
  TransactionDetails,
  TransactionGroup,
  TransactionList,
  TransactionReason,
  TransactionSummary,
  TransactionSummaryAmount,
  TransactionTitle,
  TransactionValue,
} from "@/registry/carat/components/transactions"
import { Badge } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/carat/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/carat/ui/tabs"

// Your data goes here. Not a real address, so nothing can be sent to it.
const address = "UQBcaratExampleAddressDoNotSendAnythingHere0x7Qe"
const minus = "−"

type Entry = {
  id: string
  day: string
  type: "received" | "sent" | "swapped"
  status?: "pending" | "failed" | "suspicious"
  name: string
  time: string
  amount: string
  symbol: string
  value: string
  comment?: string
}

const entries: Entry[] = [
  { id: "a1", day: "Today", type: "sent", status: "pending", name: "alex.ton", time: "14:40", amount: `${minus}25`, symbol: "GRAM", value: "$12.50" },
  { id: "a2", day: "Today", type: "received", name: "maria.ton", time: "14:32", amount: "+25", symbol: "GRAM", value: "$12.50", comment: "Thanks for lunch!" },
  { id: "a3", day: "Today", type: "sent", name: "alex.ton", time: "11:08", amount: `${minus}120.5`, symbol: "GRAM", value: "$60.25" },
  { id: "a4", day: "Today", type: "swapped", name: "Gram to Tether", time: "09:47", amount: "+49.80", symbol: "USDT", value: `${minus}100 GRAM` },
  { id: "b1", day: "Yesterday", type: "sent", status: "failed", name: "alex.ton", time: "10:15", amount: `${minus}25`, symbol: "GRAM", value: "Not sent" },
  { id: "b2", day: "Yesterday", type: "received", status: "suspicious", name: "UQAb…x7Qe", time: "03:12", amount: "+0.0001", symbol: "GRAM", value: "$0.00", comment: "Claim your prize at scam.example" },
  { id: "c1", day: "20 December", type: "sent", name: "a-very-long-name-for-a-wallet.ton", time: "21:40", amount: `${minus}12480350.75`, symbol: "wsGRAM", value: "$6,240,175.38" },
]

const statusText = { pending: "Sending…", failed: "Failed" }
const typeText = { received: "Received", sent: "Sent", swapped: "Swapped" }
const group = (amount: string) => amount.replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ",")

export function TransactionHistory({
  container,
}: {
  /** Where the dialog renders. The end of the body by default. */
  container?: HTMLElement | null
}) {
  const [entry, setEntry] = React.useState(entries[0])
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Tabs defaultValue="all">
        <TabsList className="w-full" aria-label="Filter">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="received">Received</TabsTrigger>
          <TabsTrigger value="sent">Sent</TabsTrigger>
        </TabsList>
        {["all", "received", "sent"].map((filter) => {
          const shown = entries.filter(
            ({ type }) => filter === "all" || type === filter
          )
          return (
            <TabsContent key={filter} value={filter}>
              <TransactionList>
                {[...new Set(shown.map(({ day }) => day))].map((day) => (
                  <TransactionGroup key={day} label={day}>
                    {shown
                      .filter((entry) => entry.day === day)
                      .map((entry) => (
                        <EntryRow
                          key={entry.id}
                          entry={entry}
                          onClick={() => {
                            setEntry(entry)
                            setOpen(true)
                          }}
                        />
                      ))}
                  </TransactionGroup>
                ))}
              </TransactionList>
            </TabsContent>
          )
        })}
      </Tabs>
      <Dialog open={open} onOpenChange={setOpen}>
        <Details entry={entry} container={container} />
      </Dialog>
    </>
  )
}

function EntryRow({
  entry,
  onClick,
}: {
  entry: Entry
  onClick: () => void
}) {
  const { type, status, name, time, amount, symbol, value, comment } = entry

  return (
    <Transaction type={type} status={status} onClick={onClick}>
      <TransactionContent>
        <TransactionTitle>{name}</TransactionTitle>
        <TransactionDescription>
          {status === "suspicious" ? (
            <>
              <Badge size="sm" variant="warning">
                Suspicious
              </Badge>
              {time}
            </>
          ) : status === "pending" ? (
            statusText.pending
          ) : (
            `${status ? statusText[status] : typeText[type]}, ${time}`
          )}
        </TransactionDescription>
        {comment && <TransactionComment>{comment}</TransactionComment>}
      </TransactionContent>
      <TransactionAmounts>
        <TransactionAmount>
          {group(amount)} {symbol}
        </TransactionAmount>
        <TransactionValue>{value}</TransactionValue>
      </TransactionAmounts>
    </Transaction>
  )
}

function Details({
  entry,
  container,
}: {
  entry: Entry
  container?: HTMLElement | null
}) {
  const { type, status, name, day, time, amount, symbol, value, comment } =
    entry
  const failed = status === "failed"

  return (
    <DialogContent container={container} aria-describedby={undefined}>
      <DialogHeader>
        <DialogTitle>
          {failed
            ? "Not sent"
            : status === "pending"
              ? "Sending"
              : typeText[type]}
        </DialogTitle>
      </DialogHeader>
      <DialogBody className="gap-3">
        <TransactionSummary>
          <TransactionSummaryAmount
            value={amount}
            symbol={symbol}
            failed={failed}
          />
          {failed ? "Nothing was sent" : value}
          <Badge
            variant={
              failed
                ? "destructive"
                : status === "pending"
                  ? "secondary"
                  : status === "suspicious"
                    ? "warning"
                    : "success"
            }
          >
            {failed
              ? "Failed"
              : status === "pending"
                ? "Sending"
                : status === "suspicious"
                  ? "Suspicious"
                  : "Completed"}
          </Badge>
        </TransactionSummary>
        {failed && (
          <TransactionReason>
            You didn’t have enough GRAM for the network fee. Add a little and
            try again.
          </TransactionReason>
        )}
        {type !== "swapped" && (
          <Address
            address={address}
            label={`${type === "received" ? "From" : "To"} ${name}`}
          />
        )}
        <TransactionDetails>
          <TransactionDetail label="Date">
            {day}, {time}
          </TransactionDetail>
          <TransactionDetail label="Network fee">0.0055 GRAM</TransactionDetail>
          {comment && status !== "suspicious" && (
            <TransactionDetail label="Comment">{comment}</TransactionDetail>
          )}
          {status !== "pending" && (
            <TransactionDetail
              label="Transaction"
              copy="9f3c51d07be24a8896e1c3f05a72d4be19c08f6735ab42de8071f9bc36d5a27e"
              copyLabel="Copy transaction ID"
            >
              9f3c…a27e
            </TransactionDetail>
          )}
        </TransactionDetails>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary">Explorer</Button>
        {type === "sent" && status !== "pending" && (
          <Button>{failed ? "Try again" : "Send again"}</Button>
        )}
      </DialogFooter>
    </DialogContent>
  )
}
