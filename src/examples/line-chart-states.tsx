"use client"

import { LineChart } from "@/registry/carat/ui/line-chart"

export default function LineChartStatesExample() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-10 sm:grid-cols-2">
      <LineChart loading label="Balance" data={[]} />
      <LineChart
        label="Balance"
        data={[]}
        empty="Your first week will show here"
      />
    </div>
  )
}
