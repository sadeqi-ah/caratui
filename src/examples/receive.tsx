import { Address } from "@/registry/carat/components/address"
import { Receive, ReceiveActions } from "@/registry/carat/components/receive"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import { CopyButton } from "@/registry/carat/ui/copy-button"
import { QRCode } from "@/registry/carat/ui/qr-code"

const address = "UQAbcaratExampleAddressDoNotSendAnythingHere0x7Qe"

export default function ReceiveExample() {
  return (
    <Receive>
      <QRCode aria-label="QR code of your address" value={address}>
        <Avatar size="lg">
          <AvatarFallback>G</AvatarFallback>
        </Avatar>
      </QRCode>
      <Address address={address} />
      <ReceiveActions>
        <Button variant="secondary">Share</Button>
        <CopyButton value={address}>Copy address</CopyButton>
      </ReceiveActions>
    </Receive>
  )
}
