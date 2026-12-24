"use client"

import { BarChart } from "@/registry/carat/ui/bar-chart"

const days = [
  { label: "8 Dec", value: 320 },
  { label: "9 Dec", value: 180 },
  { label: "10 Dec", value: 410 },
  { label: "11 Dec", value: 260 },
  { label: "12 Dec", value: 540 },
  { label: "13 Dec", value: 390 },
  { label: "14 Dec", value: 620 },
]

export default function BarChartExample() {
  return (
    <BarChart
      label="Received in the last week"
      className="w-full max-w-md"
      data={days}
      formatValue={(value) => `$${value}`}
    />
  )
}
