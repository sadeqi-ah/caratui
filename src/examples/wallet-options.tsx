import {
  WalletOption,
  WalletOptions,
} from "@/registry/carat/components/wallet-options"

export default function WalletOptionsExample() {
  return (
    <WalletOptions label="Wallets" className="w-full max-w-sm">
      <WalletOption name="Wallet" note="In Telegram" />
      <WalletOption name="Tonkeeper" opening />
      <WalletOption name="MyTonWallet" />
    </WalletOptions>
  )
}
