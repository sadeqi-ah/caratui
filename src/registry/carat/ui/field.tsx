import * as React from "react"

import { cn } from "@/lib/utils"

// Radix adds hidden inputs inside forms. They are left out, so that one disabled
// choice does not dim the label of the whole group.
const dimmed =
  "group-has-[input:not([aria-hidden]):disabled,textarea:disabled,select:not([aria-hidden]):disabled,[data-slot=select-trigger]:disabled]/field:opacity-40"

// Under a label that is beside its control.
const beside =
  "group-data-[orientation=horizontal]/field:px-0 group-data-[orientation=horizontal]/field:text-[13px]/4 group-data-[orientation=horizontal]/field:font-medium"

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
 * aria-describedby so screen readers announce them together. Use the horizontal
 * orientation for a checkbox or radio with its text beside it.
 */
function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal"
}) {
  return (
    <div
      data-slot="field"
      data-orientation={orientation}
      role="group"
      className={cn(
        "group/field flex w-full",
        orientation === "vertical"
          ? "flex-col gap-2"
          : "items-start gap-3 has-[>[data-size=sm]]:gap-2 has-[>button:disabled]:[&>:not(button)]:opacity-40",
        className
      )}
      {...props}
    />
  )
}

/** The label and the hint of a horizontal field. */
function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)}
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
        "group-data-[orientation=horizontal]/field:px-0 group-data-[orientation=horizontal]/field:pt-px group-data-[orientation=horizontal]/field:text-base/5 group-data-[orientation=horizontal]/field:font-semibold",
        "group-data-[orientation=horizontal]/field:group-has-[>[data-size=sm]]/field:pt-0 group-data-[orientation=horizontal]/field:group-has-[>[data-size=sm]]/field:text-[15px]/[18px] group-data-[orientation=horizontal]/field:group-has-[>[data-size=sm]]/field:font-medium",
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
        beside,
        dimmed,
        className
      )}
      {...props}
    />
  )
}

/** Puts the hint and a FieldCount on one line below the control. */
function FieldFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-footer"
      className={cn(
        "flex items-start justify-between gap-3 px-4 [&>p]:min-w-0 [&>p]:px-0",
        className
      )}
      {...props}
    />
  )
}

/** How much of a limit is used, such as 24/120. */
function FieldCount({
  className,
  value,
  max,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  max: number
}) {
  return (
    <span
      data-slot="field-count"
      className={cn(
        "ms-auto shrink-0 text-xs/4 font-semibold tabular-nums",
        value > max
          ? "text-[color:var(--danger,var(--destructive))]"
          : "text-muted-foreground",
        dimmed,
        className
      )}
      {...props}
    >
      {value}/{max}
    </span>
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
        beside,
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
  FieldContent,
  FieldCount,
  FieldDescription,
  FieldError,
  FieldFooter,
  FieldGroup,
  FieldHeader,
  FieldLabel,
}
