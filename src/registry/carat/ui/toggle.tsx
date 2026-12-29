"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control,9999px)] bg-secondary font-bold whitespace-nowrap text-secondary-foreground select-none",
    "transition-[background-color,color,scale] duration-150 ease-linear active:duration-100",
    "hover:bg-[var(--secondary-hover,color-mix(in_oklab,var(--secondary)_94%,var(--foreground)))]",
    "data-[state=on]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] data-[state=on]:text-[color:var(--primary-tint-foreground,var(--primary))]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      size: {
        default:
          "h-12 px-6 text-[17px]/5 motion-safe:active:scale-[0.98] [&_svg:not([class*='size-'])]:size-5",
        sm: "h-8 px-4 text-[15px]/5 motion-safe:active:scale-95 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 [&_svg:not([class*='size-'])]:size-4",
        icon: "size-12 motion-safe:active:scale-95 [&_svg:not([class*='size-'])]:size-5",
        "icon-sm":
          "size-8 motion-safe:active:scale-95 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: { size: "default" },
  }
)

/** A button that stays on. For a setting that is a word in a sentence, use a switch. */
function Toggle({
  className,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ size }), className)}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
