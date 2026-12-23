"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// The thumb is taller than the track, so the track is drawn by ::before. The
// invisible ::after grows the hit area to 44px on touch screens.
function Switch({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "default" | "sm"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "group/switch relative inline-flex shrink-0 items-center rounded-full",
        "data-[size=default]:h-[18px] data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6",
        "before:absolute before:inset-x-0 before:rounded-full before:bg-input before:transition-colors before:duration-100 before:ease-in data-[state=checked]:before:bg-primary",
        "data-[size=default]:before:h-3 data-[size=sm]:before:h-2.5",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "pointer-coarse:after:absolute pointer-coarse:data-[size=default]:after:-inset-x-1.5 pointer-coarse:data-[size=default]:after:-inset-y-[13px] pointer-coarse:data-[size=sm]:after:-inset-x-2.5 pointer-coarse:data-[size=sm]:after:-inset-y-[15px]",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none relative block rounded-full border-2 border-input bg-card data-[state=checked]:border-primary",
          "transition-[translate,border-color] duration-100 ease-in motion-reduce:transition-none",
          "group-data-[size=default]/switch:size-[18px] group-data-[size=default]/switch:data-[state=checked]:translate-x-3.5 rtl:group-data-[size=default]/switch:data-[state=checked]:-translate-x-3.5",
          "group-data-[size=sm]/switch:size-3.5 group-data-[size=sm]/switch:data-[state=checked]:translate-x-2.5 rtl:group-data-[size=sm]/switch:data-[state=checked]:-translate-x-2.5"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
