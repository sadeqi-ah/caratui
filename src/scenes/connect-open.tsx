"use client"

import { ConnectWallet } from "@/registry/carat/blocks/connect-wallet/components/connect-wallet"
import { Swap } from "@/registry/carat/blocks/swap/components/swap"

/** The list of wallets, open over the app that asks for one. */
export default function ConnectOpenScene() {
  return (
    <>
      <Swap defaultAmount="125.5" />
      <div hidden>
        <ConnectWallet open account={null} onAccountChange={() => {}} />
      </div>
    </>
  )
}
