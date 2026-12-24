import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/carat/ui/collapsible"

function Row({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 text-[15px]/5 font-medium">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}

export default function CollapsibleExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <dl className="flex flex-col gap-2">
        <Row name="You send" value="120 USDT" />
        <Row name="Fee" value="0.05 GRAM" />
      </dl>
      <Collapsible>
        <CollapsibleTrigger openLabel="Fewer details">
          More details
        </CollapsibleTrigger>
        <CollapsibleContent>
          <dl className="flex flex-col gap-2 rounded-[20px] bg-accent p-4">
            <Row name="Network" value="TON" />
            <Row name="Route" value="2 pools" />
            <Row name="At the worst" value="119.4 USDT" />
          </dl>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
