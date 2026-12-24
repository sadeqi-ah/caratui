"use client"

import * as React from "react"
import type { VariantProps } from "class-variance-authority"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { toggleVariants } from "@/registry/carat/ui/toggle"

type Size = VariantProps<typeof toggleVariants>["size"]

const SizeContext = React.createContext<Size>("default")

/** Picks one or many. The toggles go on to the next line when they do not fit. */
function ToggleGroup({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & { size?: Size }) {
  return (
    <SizeContext.Provider value={size}>
      <ToggleGroupPrimitive.Root
        data-slot="toggle-group"
        className={cn(
          // Small ones reach 44px on touch screens, so their lines need room.
          "flex flex-wrap gap-2",
          (size === "sm" || size === "icon-sm") && "pointer-coarse:gap-y-3",
          className
        )}
        {...props}
      />
    </SizeContext.Provider>
  )
}

function ToggleGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const size = React.useContext(SizeContext)

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(toggleVariants({ size }), className)}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
