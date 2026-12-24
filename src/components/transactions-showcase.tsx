"use client"

import * as React from "react"

import { TransactionHistory } from "@/registry/carat/blocks/transaction-history/components/transaction-history"
import {
  Transaction,
  TransactionAmount,
  TransactionAmounts,
  TransactionComment,
  TransactionContent,
  TransactionDescription,
  TransactionGroup,
  TransactionList,
  TransactionListLoading,
  TransactionListMessage,
  TransactionListMessageTitle,
  TransactionTitle,
  TransactionValue,
} from "@/registry/carat/components/transactions"
import { Button } from "@/registry/carat/ui/button"

export function TransactionsShowcase() {
  return (
    <section aria-label="Transactions" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Transactions</h2>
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
      aria-label={`Transactions ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      <div className="grid gap-12 *:min-w-0 md:grid-cols-2 lg:grid-cols-3">
        <TransactionHistory container={container} />
        <div className="flex flex-col gap-12">
          <TransactionListLoading rows={4} />
          <TransactionListMessage>
            <TransactionListMessageTitle>
              No transactions yet
            </TransactionListMessageTitle>
            <p>Your transfers will show up here.</p>
            <Button size="sm" variant="secondary">
              Receive
            </Button>
          </TransactionListMessage>
        </div>
        <Persian />
      </div>
    </section>
  )
}

function Persian() {
  return (
    <div dir="rtl" lang="fa">
      <TransactionList>
        <TransactionGroup label="امروز">
          <Transaction type="received">
            <TransactionContent>
              <TransactionTitle>maria.ton</TransactionTitle>
              <TransactionDescription>دریافت، ۱۴:۳۲</TransactionDescription>
              <TransactionComment>بابت ناهار ممنون!</TransactionComment>
            </TransactionContent>
            <TransactionAmounts>
              <TransactionAmount>+25 GRAM</TransactionAmount>
              <TransactionValue>$12.50</TransactionValue>
            </TransactionAmounts>
          </Transaction>
          <Transaction type="sent" status="failed">
            <TransactionContent>
              <TransactionTitle>a-very-long-name.ton</TransactionTitle>
              <TransactionDescription>ناموفق، ۱۰:۱۵</TransactionDescription>
            </TransactionContent>
            <TransactionAmounts>
              <TransactionAmount>−120.5 GRAM</TransactionAmount>
              <TransactionValue>ارسال نشد</TransactionValue>
            </TransactionAmounts>
          </Transaction>
          <Transaction type="sent" asChild>
            <a href="#transaction">
              <TransactionContent>
                <TransactionTitle>علی</TransactionTitle>
                <TransactionDescription>ارسال، ۰۹:۰۰</TransactionDescription>
              </TransactionContent>
              <TransactionAmounts>
                <TransactionAmount>−3 GRAM</TransactionAmount>
                <TransactionValue>$1.50</TransactionValue>
              </TransactionAmounts>
            </a>
          </Transaction>
        </TransactionGroup>
      </TransactionList>
    </div>
  )
}
