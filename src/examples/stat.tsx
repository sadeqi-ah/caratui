import { Card } from "@/registry/carat/ui/card"
import {
  Stat,
  StatChange,
  StatDescription,
  StatLabel,
  StatValue,
} from "@/registry/carat/ui/stat"

export default function StatExample() {
  return (
    <Card className="w-full max-w-60 p-5">
      <Stat>
        <StatLabel>Payments</StatLabel>
        <StatValue>248</StatValue>
        <StatDescription>
          <StatChange tone="good">+12%</StatChange> since November
        </StatDescription>
      </Stat>
    </Card>
  )
}
