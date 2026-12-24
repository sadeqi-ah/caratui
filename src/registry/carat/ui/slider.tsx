"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Picks a number, or a range when the value has two. Give it an aria-label, and
 * a range a thumbLabels entry for each end.
 */
function Slider({
  className,
  value,
  defaultValue,
  min = 0,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  thumbLabels,
  formatValue,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  /** One name for each thumb, such as "Lowest price" and "Highest price". */
  thumbLabels?: string[]
  /** What a screen reader says for a value, such as "50%". */
  formatValue?: (value: number) => string
}) {
  const [own, setOwn] = React.useState(defaultValue ?? [min])
  const values = value ?? own

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      min={min}
      value={values}
      className={cn(
        "group/slider relative flex h-6 w-full touch-none items-center select-none data-disabled:opacity-40",
        "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-6 data-[orientation=vertical]:flex-col",
        // Reaches 44px, so the track is as easy to press as the thumb.
        "before:absolute before:-inset-y-2.5 before:inset-x-0 data-[orientation=vertical]:before:-inset-x-2.5 data-[orientation=vertical]:before:inset-y-0",
        className
      )}
      {...props}
      onValueChange={(next) => {
        setOwn(next)
        props.onValueChange?.(next)
      }}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute h-full bg-primary data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {values.map((current, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={thumbLabels?.[index] ?? label}
          aria-labelledby={thumbLabels ? undefined : labelledBy}
          aria-describedby={describedBy}
          aria-valuetext={formatValue?.(current)}
          className={cn(
            "relative flex size-6 cursor-grab items-center justify-center rounded-full bg-primary outline-hidden active:cursor-grabbing group-data-disabled/slider:cursor-not-allowed",
            "after:size-2 after:rounded-full after:bg-primary-foreground",
            "before:absolute before:inset-0 before:rounded-full before:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] before:transition-[inset] before:duration-150 before:ease-out active:before:-inset-2 focus-visible:before:-inset-2 motion-reduce:before:transition-none"
          )}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
