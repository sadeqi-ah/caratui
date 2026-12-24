import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { QRCode } from "@/registry/carat/ui/qr-code"

export default function QrCodeExample() {
  return (
    <QRCode
      aria-label="QR code of the site"
      value="https://ton.org"
      className="w-56"
    >
      <Avatar size="lg">
        <AvatarFallback>G</AvatarFallback>
      </Avatar>
    </QRCode>
  )
}
