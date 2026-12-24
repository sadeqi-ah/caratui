"use client"

import { BarChart } from "@/registry/carat/ui/bar-chart"

const days = [
  { label: "Mo", value: 320 },
  { label: "Tu", value: 180 },
  { label: "We", value: 410 },
  { label: "Th", value: 260 },
  { label: "Fr", value: 540 },
  { label: "Sa", value: 390 },
  { label: "Su", value: 300, partial: true },
]

export default function BarChartExample() {
  return (
    <BarChart
      label="Received this week"
      className="w-full max-w-md"
      data={days}
      formatValue={(value) => `$${value}`}
    />
  )
}
