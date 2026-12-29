import { ScrollArea } from "@/registry/carat/ui/scroll-area"

const networks = [
  "TON",
  "Ethereum",
  "Solana",
  "Bitcoin",
  "Tron",
  "Polygon",
  "Arbitrum",
  "Base",
  "Optimism",
  "Avalanche",
  "Cosmos",
  "Near",
]

export default function ScrollAreaExample() {
  return (
    <ScrollArea
      type="always"
      data-surface="card"
      className="h-56 w-full max-w-xs rounded-[24px] bg-card text-card-foreground"
    >
      <ul className="py-2">
        {networks.map((network) => (
          <li key={network} className="px-4 py-2.5 text-base/5 font-semibold">
            {network}
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}
