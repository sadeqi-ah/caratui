"use client"

import { LineChart } from "@/registry/carat/ui/line-chart"

const gram = [450, 630, 760, 670, 940, 1210, 1120, 1480, 1660, 1840]
const tether = [670, 580, 760, 900, 810, 990, 1080, 1030, 1210, 1300]
const stars = [220, 310, 270, 450, 540, 490, 670, 630, 760, 810]

const paid = gram.map((value, i) => ({
  label: `${i * 3 + 1} Dec`,
  gram: value,
  tether: tether[i],
  stars: stars[i],
}))

export default function LineChartSeriesExample() {
  return (
    <LineChart
      area
      label="Paid each day"
      className="w-full max-w-md"
      min={0}
      data={paid}
      series={[
        { key: "gram", label: "Gram" },
        { key: "tether", label: "Tether" },
        { key: "stars", label: "Stars" },
      ]}
      formatValue={(value) => `$${value.toLocaleString("en-US")}`}
    />
  )
}
