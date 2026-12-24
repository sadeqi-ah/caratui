"use client"

import * as React from "react"

import {
  TokenAmount,
  TokenAmountAction,
  TokenAmountContent,
  TokenAmountHeader,
  TokenAmountInput,
  TokenAmountLabel,
  TokenPicker,
  TokenSwap,
  TokenSwapButton,
} from "@/registry/carat/components/token-amount"

export default function TokenAmountExample() {
  const [pay, setPay] = React.useState("125.5")
  const get = pay && String(Math.round(Number(pay) * 49.85) / 100)

  return (
    <TokenSwap className="w-full max-w-sm">
      <TokenAmount>
        <TokenAmountHeader>
          <TokenAmountLabel htmlFor="pay">You pay</TokenAmountLabel>
          <TokenAmountAction onClick={() => setPay("1204.5")}>
            Max: 1,204.5
          </TokenAmountAction>
        </TokenAmountHeader>
        <TokenAmountContent>
          <TokenAmountInput
            id="pay"
            value={pay}
            onValueChange={setPay}
            placeholder="0"
          />
          <TokenPicker>GRAM</TokenPicker>
        </TokenAmountContent>
      </TokenAmount>
      <TokenSwapButton aria-label="Change direction" />
      <TokenAmount>
        <TokenAmountHeader>
          <TokenAmountLabel htmlFor="get">You get</TokenAmountLabel>
        </TokenAmountHeader>
        <TokenAmountContent>
          <TokenAmountInput
            id="get"
            value={get}
            onValueChange={() => {}}
            placeholder="0"
            readOnly
          />
          <TokenPicker>USDT</TokenPicker>
        </TokenAmountContent>
      </TokenAmount>
    </TokenSwap>
  )
}
