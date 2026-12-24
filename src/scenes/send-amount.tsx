"use client"

import { SendPage } from "@/registry/carat/blocks/send/components/send"

/** The step with the amount, which says more than the empty first one. */
export default function SendAmountScene() {
  return (
    <SendPage
      className="min-h-dvh"
      onClose={() => {}}
      defaultValue={{
        recipient: {
          name: "alex.ton",
          address: "UQBcaratExampleAddressDoNotSendAnythingHere0x7Qe",
        },
        amount: "125.5",
      }}
    />
  )
}
