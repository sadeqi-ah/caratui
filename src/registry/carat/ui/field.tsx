import * as React from "react"

import { cn } from "@/lib/utils"

const dimmed =
  "group-has-[input:disabled,textarea:disabled,select:disabled,[data-slot=select-trigger]:disabled]/field:opacity-40"

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn("flex w-full flex-col gap-5", className)}
      {...props}
    />
  )
}

/**
 * A label, a control and a hint or error. Connect them with htmlFor and
 * aria-describedby so screen readers announce them together.
 */
function Field({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field"
      role="group"
      className={cn("group/field flex w-full flex-col gap-2", className)}
      {...props}
    />
  )
}

/** Puts a FieldAction on the same line as the label. */
function FieldHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-header"
      className={cn("flex items-start justify-between gap-2 px-4", className)}
      {...props}
    />
  )
}

function FieldLabel({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="field-label"
      className={cn(
        "px-4 text-[13px]/[18px] font-bold text-foreground in-data-[slot=field-header]:min-w-0 in-data-[slot=field-header]:px-0",
        dimmed,
        className
      )}
      {...props}
    />
  )
}

function FieldAction({
  className,
  type = "button",
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type={type}
      data-slot="field-action"
      className={cn(
        "relative shrink-0 rounded-sm text-[13px]/[18px] font-bold text-[color:var(--link,var(--primary))] underline-offset-2 hover:underline",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40",
        // Grows the hit area on touch screens without reaching the input below.
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-top-4.5 pointer-coarse:after:-bottom-2",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "px-4 text-xs/4 font-semibold text-muted-foreground",
        dimmed,
        className
      )}
      {...props}
    />
  )
}

/** Shown in place of the description. Renders nothing without a message. */
function FieldError({ className, children, ...props }: React.ComponentProps<"p">) {
  if (!children) return null

  return (
    <p
      data-slot="field-error"
      role="alert"
      className={cn(
        "px-4 text-xs/4 font-semibold text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    >
      {children}
    </p>
  )
}

export {
  Field,
  FieldAction,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldHeader,
  FieldLabel,
}
