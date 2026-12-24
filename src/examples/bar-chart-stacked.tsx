"use client"

import { BarChart } from "@/registry/carat/ui/bar-chart"

const months = [
  { label: "Jul", gram: 1080, tether: 770, stars: 360 },
  { label: "Aug", gram: 1290, tether: 880, stars: 460 },
  { label: "Sep", gram: 1190, tether: 1030, stars: 410 },
  { label: "Oct", gram: 1600, tether: 980, stars: 570 },
  { label: "Nov", gram: 1800, tether: 1190, stars: 520 },
  { label: "Dec", gram: 2010, tether: 1340, stars: 770 },
]

export default function BarChartStackedExample() {
  return (
    <BarChart
      label="Paid each month"
      className="w-full max-w-md"
      data={months}
      series={[
        { key: "gram", label: "Gram" },
        { key: "tether", label: "Tether" },
        { key: "stars", label: "Stars" },
      ]}
      formatValue={(value) => `$${value.toLocaleString("en-US")}`}
    />
  )
}
