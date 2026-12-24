import { Sparkline } from "@/registry/carat/ui/sparkline"

const tokens = [
  { name: "Gram", price: "$0.50", change: "+2.4%", week: [40, 50, 44, 60, 56, 70, 84] },
  { name: "Dogs", price: "$0.0004", change: "+5.1%", week: [20, 24, 40, 34, 50, 66, 80] },
  { name: "Notcoin", price: "$0.008", change: "−1.2%", week: [80, 72, 76, 60, 64, 48, 40] },
  { name: "Tether", price: "$1.00", change: "0.0%", week: [1, 1.001, 0.999, 1, 1.001, 1, 1] },
]

export default function SparklineExample() {
  return (
    <ul className="flex w-full max-w-sm flex-col gap-4">
      {tokens.map((token) => (
        <li key={token.name} className="flex items-center gap-4">
          <span className="min-w-0 grow truncate font-semibold">
            {token.name}
          </span>
          <Sparkline values={token.week} />
          <span className="flex w-18 flex-col items-end tabular-nums">
            <span className="font-semibold">{token.price}</span>
            <span
              dir="ltr"
              className="text-[13px]/4 font-medium text-muted-foreground"
            >
              {token.change}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
