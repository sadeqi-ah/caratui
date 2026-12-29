"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { inputFill } from "@/registry/carat/ui/input"

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 has-[>[data-slot=radio-group-card]]:gap-2",
        className
      )}
      {...props}
    />
  )
}

const circleClasses = [
  "relative inline-flex shrink-0 items-center justify-center rounded-full border-2 border-input bg-card transition-[background-color,border-color] duration-100 ease-out",
  "before:rounded-full before:bg-primary-foreground before:transition-[scale] before:duration-150 before:ease-out motion-reduce:before:transition-none",
]

// The invisible ::after grows the hit area to 44px on touch screens.
function RadioGroupItem({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  size?: "default" | "sm"
}) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      data-size={size}
      className={cn(
        circleClasses,
        "cursor-pointer data-[size=default]:size-[22px] data-[size=default]:before:size-2 data-[size=sm]:size-[18px] data-[size=sm]:before:size-1.5",
        "aria-invalid:border-[color:var(--danger,var(--destructive))] data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=unchecked]:before:scale-0",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "pointer-coarse:after:absolute pointer-coarse:data-[size=default]:after:-inset-[13px] pointer-coarse:data-[size=sm]:after:-inset-[15px]",
        className
      )}
      {...props}
    />
  )
}

/**
 * A choice as a whole card, for a few choices that need explaining. The chosen
 * card is told apart by its fill. Its parts are spans, since it is a button.
 */
function RadioGroupCard({
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-card"
      className={cn(
        "group/radio-card flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-[var(--radius-card,24px)] p-4 text-start text-foreground transition-colors duration-150 ease-out",
        inputFill,
        "data-[state=checked]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</span>
      <span
        aria-hidden
        className={cn(
          circleClasses,
          "size-[22px] before:size-2 group-aria-invalid/radio-card:border-[color:var(--danger,var(--destructive))] group-data-[state=checked]/radio-card:border-primary group-data-[state=checked]/radio-card:bg-primary group-data-[state=unchecked]/radio-card:before:scale-0"
        )}
      />
    </RadioGroupPrimitive.Item>
  )
}

function RadioGroupCardTitle({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="radio-group-card-title"
      className={cn("text-base/5 font-semibold", className)}
      {...props}
    />
  )
}

function RadioGroupCardDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="radio-group-card-description"
      className={cn(
        "text-[13px]/4 font-medium text-muted-foreground group-data-[state=checked]/radio-card:text-[color:var(--primary-tint-foreground,var(--primary))]",
        className
      )}
      {...props}
    />
  )
}

export {
  RadioGroup,
  RadioGroupCard,
  RadioGroupCardDescription,
  RadioGroupCardTitle,
  RadioGroupItem,
}
