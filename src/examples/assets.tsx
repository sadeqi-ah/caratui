import {
  Asset,
  AssetAmount,
  AssetChange,
  AssetContent,
  AssetDescription,
  AssetList,
  AssetTitle,
  AssetValue,
} from "@/registry/carat/components/assets"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"

const assets = [
  {
    name: "Gram",
    price: "$0.50",
    trend: "up",
    change: "+2.4%",
    amount: "1,204.5",
    value: "$602.25",
  },
  {
    name: "Tether",
    price: "$1.00",
    trend: "flat",
    change: "0.0%",
    amount: "540",
    value: "$540.00",
  },
  {
    name: "Notcoin",
    price: "$0.008",
    trend: "down",
    change: "−1.2%",
    amount: "12,000",
    value: "$96.00",
  },
] as const

export default function AssetsExample() {
  return (
    <AssetList aria-label="Tokens" className="w-full max-w-md">
      {assets.map((asset) => (
        <Asset key={asset.name}>
          <Avatar aria-hidden>
            <AvatarFallback>{asset.name[0]}</AvatarFallback>
          </Avatar>
          <AssetContent>
            <AssetTitle>{asset.name}</AssetTitle>
            <AssetDescription>
              {asset.price}{" "}
              <AssetChange trend={asset.trend}>{asset.change}</AssetChange>
            </AssetDescription>
          </AssetContent>
          <AssetContent align="end">
            <AssetAmount>{asset.amount}</AssetAmount>
            <AssetValue>{asset.value}</AssetValue>
          </AssetContent>
        </Asset>
      ))}
    </AssetList>
  )
}
