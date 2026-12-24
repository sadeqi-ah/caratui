"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// The marks are part of the control, like the thumb of a switch, so they look
// the same with every icon library. The invisible ::after grows the hit area to
// 44px on touch screens.
function Checkbox({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  size?: "default" | "sm"
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-size={size}
      className={cn(
        "group/checkbox relative inline-flex shrink-0 cursor-pointer border-2 border-input bg-card text-primary-foreground",
        "data-[size=default]:size-[22px] data-[size=default]:rounded-[7px] data-[size=sm]:size-[18px] data-[size=sm]:rounded-[6px]",
        "transition-[background-color,border-color] duration-100 ease-out",
        "data-[state=unchecked]:aria-invalid:border-[color:var(--danger,var(--destructive))] not-data-[state=unchecked]:border-primary not-data-[state=unchecked]:bg-primary",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "pointer-coarse:after:absolute pointer-coarse:data-[size=default]:after:-inset-[13px] pointer-coarse:data-[size=sm]:after:-inset-[15px]",
        className
      )}
      {...props}
    >
      <svg
        viewBox="0 0 22 22"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className="pointer-events-none absolute -inset-0.5 stroke-[2.25] group-data-[size=sm]/checkbox:stroke-[2.45]"
      >
        <path
          d="M6.5 11.5 9.75 14.75 15.75 8"
          pathLength={1}
          strokeDasharray={1}
          className="opacity-0 [stroke-dashoffset:1] group-data-[state=checked]/checkbox:opacity-100 group-data-[state=checked]/checkbox:transition-[stroke-dashoffset] group-data-[state=checked]/checkbox:duration-200 group-data-[state=checked]/checkbox:ease-out group-data-[state=checked]/checkbox:[stroke-dashoffset:0] motion-reduce:transition-none!"
        />
        <path
          d="M6.6 11h8.8"
          className="opacity-0 group-data-[state=indeterminate]/checkbox:opacity-100"
        />
      </svg>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
