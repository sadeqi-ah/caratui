"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { inputFill } from "@/registry/carat/ui/input"
import { Skeleton } from "@/registry/carat/ui/skeleton"

/**
 * The whole address in groups of four, for comparing it. It is never shortened,
 * since a fake one can share its first and last letters.
 */
function Address({
  className,
  address,
  label = "Your address",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** Shows a placeholder until it is set. */
  address?: string
  label?: React.ReactNode
}) {
  const groups = address?.match(/.{1,4}/g) ?? Array.from({ length: 12 })

  return (
    <div
      data-slot="address"
      aria-busy={!address || undefined}
      className={cn(
        "flex w-full flex-col gap-2 rounded-[var(--radius-card,24px)] p-4",
        inputFill,
        className
      )}
      {...props}
    >
      <span className="text-[13px]/4 font-medium text-muted-foreground">
        {label}
      </span>
      {address && <span className="sr-only select-none">{address}</span>}
      <span
        aria-hidden
        dir="ltr"
        translate="no"
        className="grid grid-cols-4 gap-y-1 text-[15px]/5 font-semibold"
        // The groups would be copied with breaks between them, and a part of an
        // address is of no use.
        onCopy={(event) => {
          if (!address) return
          event.clipboardData.setData("text/plain", address)
          event.preventDefault()
        }}
      >
        {groups.map((group, index) => (
          <span key={index}>
            {address ? (
              (group as string)
            ) : (
              <Skeleton variant="text" className="w-10" />
            )}
          </span>
        ))}
      </span>
    </div>
  )
}

export { Address }
