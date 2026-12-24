import { ArrowDown, ArrowUp, Swap } from "@/components/example-icons"
import {
  WalletAction,
  WalletActions,
} from "@/registry/carat/components/wallet-actions"

export default function WalletActionsExample() {
  return (
    <WalletActions className="w-full max-w-sm">
      <WalletAction icon={<ArrowUp />}>Send</WalletAction>
      <WalletAction icon={<ArrowDown />}>Receive</WalletAction>
      <WalletAction icon={<Swap />}>Swap</WalletAction>
    </WalletActions>
  )
}
