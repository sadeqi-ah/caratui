import { RingChart } from "@/registry/carat/ui/ring-chart"

export default function RingChartExample() {
  return (
    <RingChart
      label="Monthly limit"
      value={680}
      max={1000}
      valueText="$680 of $1,000"
    />
  )
}
