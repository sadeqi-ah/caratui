import AlertExample from "@/examples/alert"
import AmountExample from "@/examples/amount-input"
import ChartExample from "@/examples/bar-chart"
import ButtonExample from "@/examples/button-variants"
import SearchExample from "@/examples/input-group"
import ItemExample from "@/examples/item"
import SelectExample from "@/examples/select"
import SliderExample from "@/examples/slider"
import SwitchExample from "@/examples/switch"
import TabsExample from "@/examples/tabs"
import { cn } from "@/lib/utils"
import { Quote, QuoteDetail } from "@/registry/carat/components/quote"

/** Many small parts side by side. */
export default function CreateComponentsScene() {
  return (
    <main className="grid min-h-dvh grid-cols-1 items-start gap-4 bg-background p-4 sm:grid-cols-2 sm:p-6">
      <Column>
        <Tile>
          <AmountExample />
        </Tile>
        <Quote collapsible={false} rate="1 GRAM ≈ 0.4985 USDT">
          <QuoteDetail label="You get at least">61.94 USDT</QuoteDetail>
          <QuoteDetail label="Price impact">−0.1%</QuoteDetail>
          <QuoteDetail label="Network fee">≈ 0.05 GRAM</QuoteDetail>
        </Quote>
        <Tile className="gap-4">
          <SearchExample />
          <SelectExample />
        </Tile>
        <ItemExample />
      </Column>
      <Column>
        <Tile>
          <ChartExample />
        </Tile>
        <Tile className="gap-8">
          <TabsExample />
          <SliderExample />
          <SwitchExample />
        </Tile>
        <AlertExample />
        <Tile>
          <ButtonExample />
        </Tile>
      </Column>
    </main>
  )
}

function Column({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-4 *:max-w-none">{children}</div>
  )
}

function Tile({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      data-surface="card"
      className={cn(
        "flex min-w-0 flex-col items-center rounded-[var(--radius-card,24px)] bg-card px-5 py-8",
        className
      )}
    >
      {children}
    </div>
  )
}
