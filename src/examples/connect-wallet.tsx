"use client"

import * as React from "react"

import {
  ConnectWallet,
  type ConnectedAccount,
} from "@/registry/carat/blocks/connect-wallet/components/connect-wallet"

export default function ConnectWalletExample() {
  const [account, setAccount] = React.useState<ConnectedAccount | null>(null)

  return (
    <div className="flex min-h-dvh items-center justify-center">
      <ConnectWallet account={account} onAccountChange={setAccount} />
    </div>
  )
}
