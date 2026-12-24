import { BarList } from "@/registry/carat/ui/bar-list"

const sources = [
  { label: "Telegram", value: 124 },
  { label: "Website", value: 68 },
  { label: "Invoices", value: 36 },
  { label: "QR code", value: 20 },
]

export default function BarListExample() {
  return (
    <BarList
      aria-label="Where payments come from"
      className="max-w-sm"
      data={sources}
    />
  )
}
