"use client"

import * as React from "react"

import { LineChart } from "@/registry/carat/ui/line-chart"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

const prices = {
  "1D": [
    0.49, 0.486, 0.488, 0.498, 0.494, 0.482, 0.478, 0.484, 0.496, 0.506, 0.501,
    0.494, 0.5, 0.508, 0.512, 0.505, 0.498, 0.502,
  ].map((value, i) => ({ label: `${i}:00`, value })),
  "1M": [
    0.44, 0.452, 0.447, 0.438, 0.45, 0.466, 0.461, 0.472, 0.488, 0.479, 0.485,
    0.502,
  ].map((value, i) => ({ label: `${i * 2 + 2} Dec`, value })),
}

export default function LineChartPriceExample() {
  const [time, setTime] = React.useState<keyof typeof prices>("1D")

  return (
    <div className="flex w-full max-w-93.5 flex-col items-center gap-6 overflow-hidden rounded-[32px] bg-background py-8">
      <div className="flex flex-col items-center gap-1 text-[15px]/5 font-medium text-muted-foreground">
        Price of Gram
        <span className="text-[44px]/13 font-extrabold text-foreground">
          $0.502
        </span>
      </div>
      <LineChart
        key={time}
        area
        showRange
        showLast
        showGrid={false}
        ticks={0}
        label="Price of Gram"
        className="w-full [--chart-height:14rem]"
        data={prices[time]}
        formatValue={(value) => `$${value.toFixed(3)}`}
      />
      <Tabs
        value={time}
        onValueChange={(next) => setTime(next as keyof typeof prices)}
      >
        <TabsList aria-label="Time">
          {Object.keys(prices).map((name) => (
            <TabsTrigger key={name} value={name}>
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
