"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { inputFill } from "@/registry/carat/ui/input"

/** An input with icons, text or buttons inside the same capsule. */
function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "flex h-12 w-full min-w-0 items-center gap-2 rounded-[var(--radius-field,9999px)] px-4 has-[>[data-align=inline-end]>button]:pe-2 has-[>[data-align=inline-start]>button]:ps-2",
        "inset-ring-ring transition-shadow duration-150 ease-linear has-[>input:focus]:inset-ring-2",
        "has-[>input[aria-invalid=true]]:inset-ring-[color:var(--danger,var(--destructive))] has-[>input[aria-invalid=true]:not(:focus)]:inset-ring",
        "has-[>input:disabled]:opacity-40",
        inputFill,
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input-group-control"
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent text-base/5 font-semibold text-foreground caret-primary outline-hidden",
        "placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  ...props
}: React.ComponentProps<"div"> & { align?: "inline-start" | "inline-end" }) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        "flex shrink-0 cursor-text items-center gap-2 text-[15px]/5 font-semibold text-muted-foreground select-none data-[align=inline-end]:order-last data-[align=inline-start]:order-first",
        "[&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-5",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        if ((event.target as HTMLElement).closest("button, a")) return
        event.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupInput }
