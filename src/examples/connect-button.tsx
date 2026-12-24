import { ConnectButton } from "@/registry/carat/components/connect-button"

export default function ConnectButtonExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ConnectButton />
      <ConnectButton connecting />
      <ConnectButton
        name="Tonkeeper"
        address="UQAbcaratExampleAddressDoNotSendAnythingHere0x7Qe"
      />
    </div>
  )
}
