import { Quote, QuoteDetail } from "@/registry/carat/components/quote"

export default function QuoteExample() {
  return (
    <Quote className="w-full max-w-sm" rate="1 GRAM ≈ 0.4985 USDT">
      <QuoteDetail label="You get at least">61.94 USDT</QuoteDetail>
      <QuoteDetail label="Price impact">−0.1%</QuoteDetail>
      <QuoteDetail label="Network fee">≈ 0.05 GRAM</QuoteDetail>
    </Quote>
  )
}
