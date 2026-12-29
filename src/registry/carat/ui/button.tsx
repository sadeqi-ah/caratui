import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { Spinner } from "@/registry/carat/ui/spinner"

// Colors that shadcn themes do not define fall back to a mix of the ones they
// do, so the button also works without the Carat theme.
const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center rounded-[var(--radius-control,9999px)] font-bold whitespace-nowrap select-none",
    "transition-[background-color,color,opacity,scale] duration-150 ease-linear active:duration-100",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none aria-disabled:pointer-events-none",
    "not-aria-busy:disabled:opacity-40 not-aria-busy:aria-disabled:opacity-40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 aria-busy:[&>svg:not([data-slot=spinner])]:hidden",
  ],
  {
    variants: {
      variant: {
        default:
          "shadow-[inset_0_1px_0_var(--glass-edge,transparent)] bg-primary text-primary-foreground hover:bg-[var(--primary-hover,color-mix(in_oklab,var(--primary)_88%,black))]",
        secondary:
          "shadow-[inset_0_1px_0_var(--glass-edge,transparent)] bg-secondary text-secondary-foreground hover:bg-[var(--secondary-hover,color-mix(in_oklab,var(--secondary)_94%,var(--foreground)))]",
        soft: "bg-[var(--primary-soft,color-mix(in_oklab,var(--primary)_12%,transparent))] text-[color:var(--primary-soft-foreground,var(--primary))] hover:bg-[var(--primary-soft-hover,color-mix(in_oklab,var(--primary)_20%,transparent))]",
        destructive:
          "shadow-[inset_0_1px_0_var(--glass-edge,transparent)] bg-destructive text-[color:var(--destructive-foreground,white)] hover:bg-[var(--destructive-hover,color-mix(in_oklab,var(--destructive)_88%,black))]",
        // An inset ring instead of a border, so the size matches other variants.
        outline:
          "bg-card text-card-foreground inset-ring inset-ring-border hover:bg-accent hover:text-accent-foreground",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "text-[color:var(--link,var(--primary))] underline-offset-2 hover:underline",
      },
      // Icon sizes match the height of the text size with the same suffix. Small
      // and round buttons shrink more when pressed, or it would be under 1px.
      // The invisible ::after grows small hit areas to 44px on touch screens.
      size: {
        xs: "h-6 gap-1 px-3 text-[13px]/4 motion-safe:active:scale-95 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-2 px-4 text-[15px]/5 motion-safe:active:scale-95 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5 [&_svg:not([class*='size-'])]:size-4",
        default:
          "h-12 gap-2 px-6 text-[17px]/5 motion-safe:active:scale-[0.98] [&_svg:not([class*='size-'])]:size-5",
        lg: "h-14 gap-2 px-8 text-[17px]/5 motion-safe:active:scale-[0.98] [&_svg:not([class*='size-'])]:size-5",
        "icon-xs":
          "size-6 motion-safe:active:scale-95 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm":
          "size-8 motion-safe:active:scale-95 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 [&_svg:not([class*='size-'])]:size-4",
        icon: "size-12 motion-safe:active:scale-95 [&_svg:not([class*='size-'])]:size-5",
        "icon-lg":
          "size-14 motion-safe:active:scale-95 [&_svg:not([class*='size-'])]:size-6",
      },
    },
    compoundVariants: [
      { variant: "link", size: ["xs", "sm", "default", "lg"], className: "px-1" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// Spinner sets its own size, so it needs the icon size of each button.
const spinnerSizes = {
  xs: "size-3.5",
  sm: "size-4",
  default: "size-5",
  lg: "size-5",
  "icon-xs": "size-3.5",
  "icon-sm": "size-4",
  icon: "size-5",
  "icon-lg": "size-6",
}

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Shows a spinner in place of the icons and blocks presses. */
    loading?: boolean
  }

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled = false,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  const inactive = disabled || loading

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
      // Links have no disabled attribute, so asChild uses the ARIA one.
      {...(asChild
        ? inactive && { "aria-disabled": true, tabIndex: -1 }
        : { disabled: inactive })}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Spinner className={spinnerSizes[size ?? "default"]} />}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Comp>
  )
}

export { Button, buttonVariants }
