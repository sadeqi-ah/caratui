"use client"

import * as React from "react"

import {
  AmountError,
  AmountField,
  AmountInput,
} from "@/registry/carat/components/amount-input"

export default function AmountInputExample() {
  const [amount, setAmount] = React.useState("125.5")
  const tooMuch = Number(amount) > 1204.5

  return (
    <AmountField className="w-full max-w-sm">
      <AmountInput
        aria-label="Amount"
        aria-invalid={tooMuch}
        value={amount}
        onValueChange={setAmount}
        symbol="GRAM"
      />
      <AmountError>{tooMuch && "You have 1,204.5 GRAM."}</AmountError>
    </AmountField>
  )
}
