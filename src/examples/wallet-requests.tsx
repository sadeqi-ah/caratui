"use client"

import * as React from "react"

import {
  type RequestPreview,
  TransactionRequest,
} from "@/registry/carat/blocks/wallet-requests/components/wallet-requests"
import { Button } from "@/registry/carat/ui/button"

const preview: RequestPreview = {
  changes: [
    { token: "Gram", amount: "−125.5 GRAM", value: "$62.75" },
    { token: "Tether", amount: "+61.94 USDT", value: "$61.94", incoming: true },
  ],
  fee: "0.05 GRAM",
  to: "UQCrcaratExampleAddressDoNotSendAnythingHere0t4Zn",
}

export default function WalletRequestsExample() {
  const [open, setOpen] = React.useState(true)

  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Ask to sign
      </Button>
      <TransactionRequest
        open={open}
        onOpenChange={setOpen}
        app={{ name: "Example Swap", site: "swap.example" }}
        preview={preview}
        onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1500))}
      />
    </div>
  )
}
