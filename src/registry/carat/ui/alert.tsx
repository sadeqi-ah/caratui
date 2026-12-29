import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"

// Themes without the status colors show those alerts in the neutral ones.
const alertVariants = cva(
  "flex w-full min-w-0 items-start gap-3 rounded-[var(--radius-card,24px)] bg-(--alert-fill) p-4 text-start text-[15px]/5 text-foreground",
  {
    variants: {
      variant: {
        default:
          "[--alert-color:var(--secondary-foreground)] [--alert-fill:var(--secondary)]",
        info: "[--alert-color:var(--info,var(--secondary-foreground))] [--alert-fill:var(--info-soft,var(--secondary))]",
        success:
          "[--alert-color:var(--success,var(--secondary-foreground))] [--alert-fill:var(--success-soft,var(--secondary))]",
        warning:
          "[--alert-color:var(--warning,var(--secondary-foreground))] [--alert-fill:var(--warning-soft,var(--secondary))]",
        destructive:
          "[--alert-color:var(--danger,var(--destructive))] [--alert-fill:var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))]",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/**
 * A message that stays on the page. For one that goes away by itself, use a
 * toast. A destructive one interrupts a screen reader, the others wait.
 */
function Alert({
  className,
  variant = "default",
  icon,
  onClose,
  closeLabel = "Close",
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Replaces the icon of the variant. Null leaves it out. */
    icon?: React.ReactNode
    /** Adds a close button. Remove the alert when it is called. */
    onClose?: () => void
    closeLabel?: string
  }) {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {icon !== null && (
        <span
          aria-hidden
          data-slot="alert-icon"
          className="flex size-5 shrink-0 items-center justify-center text-(--alert-color) [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5"
        >
          {icon ?? <AlertIcon variant={variant} />}
        </span>
      )}
      <div
        data-slot="alert-content"
        className="flex min-w-0 flex-1 flex-col gap-1"
      >
        {children}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="relative -m-1.5 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--alert-color) opacity-70 outline-ring transition-opacity duration-150 hover:opacity-100 focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
        >
          <IconPlaceholder
            hugeicons="Cancel01Icon"
            lucide="XIcon"
            tabler="IconX"
            phosphor="XIcon"
            remixicon="RiCloseLine"
            aria-hidden
            className="size-4"
          />
        </button>
      )}
    </div>
  )
}

function AlertIcon({
  variant,
}: Pick<VariantProps<typeof alertVariants>, "variant">) {
  if (variant === "success")
    return (
      <IconPlaceholder
        hugeicons="CheckmarkCircle02Icon"
        lucide="CircleCheckIcon"
        tabler="IconCircleCheck"
        phosphor="CheckCircleIcon"
        remixicon="RiCheckboxCircleLine"
      />
    )
  if (variant === "warning")
    return (
      <IconPlaceholder
        hugeicons="Alert02Icon"
        lucide="TriangleAlertIcon"
        tabler="IconAlertTriangle"
        phosphor="WarningIcon"
        remixicon="RiAlertLine"
      />
    )
  if (variant === "destructive")
    return (
      <IconPlaceholder
        hugeicons="AlertCircleIcon"
        lucide="CircleAlertIcon"
        tabler="IconAlertCircle"
        phosphor="WarningCircleIcon"
        remixicon="RiErrorWarningLine"
      />
    )
  return (
    <IconPlaceholder
      hugeicons="InformationCircleIcon"
      lucide="InfoIcon"
      tabler="IconInfoCircle"
      phosphor="InfoIcon"
      remixicon="RiInformationLine"
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-title"
      className={cn("font-bold text-(--alert-color)", className)}
      {...props}
    />
  )
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("font-medium text-pretty", className)}
      {...props}
    />
  )
}

/** A row for small buttons. Secondary ones take the color of the alert. */
function AlertActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-actions"
      className={cn(
        "mt-2 flex flex-wrap gap-2",
        "[--secondary-foreground:var(--alert-color)] [--secondary-hover:color-mix(in_srgb,var(--alert-color)_22%,transparent)] [--secondary:color-mix(in_srgb,var(--alert-color)_14%,transparent)]",
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertActions, AlertDescription, AlertTitle, alertVariants }
