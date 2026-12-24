"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import { ColorPicker } from "@/registry/carat/ui/color-picker"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/carat/ui/popover"

export default function ColorPickerPopoverExample() {
  const [color, setColor] = React.useState("#12A07A")

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">
          <span style={{ background: color }} className="size-5 rounded-full" />
          {color}
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Color" className="w-80 p-3">
        <ColorPicker value={color} onValueChange={setColor} />
      </PopoverContent>
    </Popover>
  )
}
