"use client"

import { DonutChart } from "@/registry/carat/ui/donut-chart"

const tokens = [
  { label: "Gram", value: 602.25 },
  { label: "Tether", value: 540 },
  { label: "Notcoin", value: 96 },
  { label: "Dogs", value: 46.25 },
]

export default function DonutChartExample() {
  return (
    <DonutChart
      label="What you hold"
      className="w-full max-w-80"
      data={tokens}
      formatValue={(value) => `$${value.toFixed(2)}`}
    />
  )
}
