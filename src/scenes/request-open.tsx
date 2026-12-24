"use client"

import { WalletHome } from "@/registry/carat/blocks/wallet-home/components/wallet-home"
import { TransactionRequest } from "@/registry/carat/blocks/wallet-requests/components/wallet-requests"

/** What an app asks for, open over the wallet. */
export default function RequestOpenScene() {
  return (
    <>
      <WalletHome className="min-h-dvh" />
      <TransactionRequest
        open
        onOpenChange={() => {}}
        app={{ name: "Example Swap", site: "swap.example" }}
        preview={{
          changes: [
            { token: "Gram", amount: "−125.5 GRAM", value: "$62.75" },
            {
              token: "Tether",
              amount: "+61.94 USDT",
              value: "$61.94",
              incoming: true,
            },
          ],
          fee: "0.05 GRAM",
          to: "UQCrcaratExampleAddressDoNotSendAnythingHere0t4Zn",
        }}
        onConfirm={async () => {}}
      />
    </>
  )
}
