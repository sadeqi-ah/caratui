"use client"

import { Slider } from "@/registry/carat/ui/slider"

export default function SliderExample() {
  return (
    <Slider
      aria-label="Amount"
      defaultValue={[25]}
      max={100}
      step={5}
      formatValue={(value) => `${value}%`}
      className="w-full max-w-xs"
    />
  )
}
