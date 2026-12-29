"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Avatar as AvatarPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const appIconVariants = cva(
  "inline-flex shrink-0 overflow-hidden bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] align-middle text-[color:var(--primary-tint-foreground,var(--primary))] select-none",
  {
    variants: {
      size: {
        default: "size-9 rounded-[10px] text-base/5 font-semibold",
        lg: "size-16 rounded-[var(--radius-row,18px)] text-3xl/9 font-extrabold",
      },
    },
    defaultVariants: { size: "default" },
  }
)

/**
 * The picture of an app or a wallet. It is square, so nobody takes it for a
 * person or a token. Its name has to be next to it, since it is not read out.
 */
function AppIcon({
  className,
  size,
  name,
  src,
  ...props
}: Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, "children"> &
  VariantProps<typeof appIconVariants> & {
    /** Shows its first letter until the picture loads, or when there is none. */
    name: string
    src?: string
  }) {
  return (
    <AvatarPrimitive.Root
      data-slot="app-icon"
      aria-hidden
      className={cn(appIconVariants({ size }), className)}
      {...props}
    >
      {src && (
        <AvatarPrimitive.Image
          src={src}
          alt=""
          className="size-full object-cover"
        />
      )}
      <AvatarPrimitive.Fallback className="flex size-full items-center justify-center">
        {Array.from(name.trim())[0]?.toUpperCase()}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}

export { AppIcon }
