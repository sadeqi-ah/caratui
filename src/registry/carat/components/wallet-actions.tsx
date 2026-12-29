import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/** A row of up to four, equally wide. */
function WalletActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="wallet-actions"
      className={cn(
        "grid w-full min-w-0 auto-cols-fr grid-flow-col gap-2",
        className
      )}
      {...props}
    />
  )
}

/** Send or receive, for example. Use asChild with the link of your router. */
function WalletAction({
  className,
  asChild = false,
  icon,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  icon: React.ReactNode
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="wallet-action"
      {...(!asChild && { type: "button" as const })}
      className={cn(
        "flex h-18 min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-card,24px)] bg-card px-1 text-center text-[13px]/[18px] font-bold text-card-foreground select-none",
        "transition-[background-color,scale] duration-150 ease-linear hover:bg-accent active:duration-100 motion-safe:active:scale-[0.98]",
        "outline-offset-2 outline-ring focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className="text-[color:var(--primary-tint-foreground,var(--primary))] [&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-5"
      >
        {icon}
      </span>
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

export { WalletAction, WalletActions }
