import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// Pills are pressable in Carat, so a badge is a rounded tag instead. Themes
// without the status colors show those badges in the neutral ones.
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap outline-offset-2 outline-ring focus-visible:outline-2 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]",
        secondary: "bg-secondary text-secondary-foreground",
        success:
          "bg-[var(--success-soft,var(--secondary))] text-[color:var(--success,var(--secondary-foreground))]",
        warning:
          "bg-[var(--warning-soft,var(--secondary))] text-[color:var(--warning,var(--secondary-foreground))]",
        destructive:
          "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]",
        info: "bg-[var(--info-soft,var(--secondary))] text-[color:var(--info,var(--secondary-foreground))]",
      },
      size: {
        default:
          "h-6 rounded-[8px] px-2 text-xs/4 font-semibold [&_svg:not([class*='size-'])]:size-3.5",
        /** Fits next to a title. */
        sm: "h-[18px] rounded-[6px] px-[5px] text-[10px]/3 font-bold [&_svg:not([class*='size-'])]:size-2.5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Badge({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      data-size={size}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

/** How many things are new. Shows nothing at zero. */
function BadgeCount({
  className,
  count,
  max = 99,
  variant = "default",
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  count: number
  max?: number
  variant?: "default" | "secondary"
}) {
  if (count <= 0) return null

  return (
    <span
      data-slot="badge-count"
      data-variant={variant}
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs/4 font-semibold tabular-nums",
        variant === "default"
          ? "bg-destructive text-[color:var(--destructive-foreground,white)]"
          : "bg-secondary text-secondary-foreground",
        className
      )}
      {...props}
    >
      {count > max ? `${max}+` : count}
    </span>
  )
}

/** Something is new. Say so in the label of the button it sits on. */
function BadgeDot({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge-dot"
      aria-hidden
      className={cn(
        "inline-block size-2 shrink-0 rounded-full bg-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Badge, BadgeCount, BadgeDot, badgeVariants }
