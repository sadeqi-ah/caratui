"use client"

import { LineChart } from "@/registry/carat/ui/line-chart"

const december = [12, 20, 18, 30, 34, 48, 44, 60]
const november = [10, 14, 22, 24, 31, 33, 42, 46, 58, 68]

const customers = november.map((value, i) => ({
  label: `${i * 3 + 1}`,
  november: value,
  december: december[i],
}))

export default function LineChartCompareExample() {
  return (
    <LineChart
      label="New customers"
      className="w-full max-w-md"
      min={0}
      data={customers}
      series={[
        { key: "december", label: "December" },
        { key: "november", label: "November", muted: true },
      ]}
    />
  )
}
