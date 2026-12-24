"use client"

import { BarChart } from "@/registry/carat/ui/bar-chart"

export default function BarChartStatesExample() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-10 sm:grid-cols-2">
      <BarChart loading label="Received" data={[]} />
      <BarChart
        label="Received"
        data={[]}
        empty="Your first week will show here"
      />
    </div>
  )
}
