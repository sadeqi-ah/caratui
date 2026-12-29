"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  MenuCheck,
  MenuHighlight,
  menuCheckClasses,
  menuDetailClasses,
  menuItemClasses,
  menuLabelClasses,
  menuSeparatorClasses,
  menuWindowClasses,
} from "@/registry/carat/ui/dropdown-menu"
import { inputFill } from "@/registry/carat/ui/input"

// The text of a row, which the trigger repeats. It stays one line of text, so a
// long name can end in dots, and what sits before it is spaced with a margin.
const textClasses =
  "min-w-0 flex-1 truncate text-start [&_:is([data-slot=avatar],svg)]:me-2.5 [&_:is([data-slot=avatar],svg)]:inline-flex [&_:is([data-slot=avatar],svg)]:align-bottom [&_[data-slot=avatar]_svg]:me-0 [&_svg:not([class*='size-'])]:size-5"

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup(props: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return (
    <span data-slot="select-value" className={textClasses}>
      <SelectPrimitive.Value {...props} />
    </span>
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  /** Small is for a short choice in a row, such as a currency. */
  size?: "default" | "sm"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "relative flex min-w-0 items-center rounded-[var(--radius-field,9999px)] whitespace-nowrap select-none",
        "inset-ring-ring outline-hidden transition-[box-shadow,background-color] duration-150 ease-linear focus-visible:inset-ring-2 data-[state=open]:inset-ring-2",
        "aria-invalid:inset-ring-[color:var(--danger,var(--destructive))] aria-invalid:not-focus-visible:not-data-[state=open]:inset-ring",
        "disabled:cursor-not-allowed disabled:opacity-40",
        size === "default"
          ? [
              "h-12 w-full gap-2.5 ps-4 pe-3.5 text-base/5 font-semibold text-foreground data-placeholder:text-muted-foreground",
              inputFill,
            ]
          : "h-8 w-fit shrink-0 gap-1 bg-secondary ps-3.5 pe-2 text-[15px]/5 font-bold text-secondary-foreground hover:bg-[var(--secondary-hover,color-mix(in_oklab,var(--secondary)_94%,var(--foreground)))] pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <IconPlaceholder
          hugeicons="ArrowDown01Icon"
          lucide="ChevronDownIcon"
          tabler="IconChevronDown"
          phosphor="CaretDownIcon"
          remixicon="RiArrowDownSLine"
          aria-hidden
          className={cn(
            "shrink-0",
            size === "default" ? "size-5 text-muted-foreground" : "size-4"
          )}
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

// As wide as the trigger, or wider when a row needs it.
function SelectContent({
  className,
  children,
  position = "popper",
  align = "start",
  sideOffset = 8,
  collisionPadding = 8,
  container,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content> & {
  /** Where to render. The end of the body by default. */
  container?: React.ComponentProps<typeof SelectPrimitive.Portal>["container"]
}) {
  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          menuWindowClasses,
          "flex max-h-[min(22rem,var(--radix-select-content-available-height))] max-w-(--radix-select-content-available-width) min-w-[max(var(--radix-select-trigger-width),10rem)] origin-(--radix-select-content-transform-origin) flex-col overflow-hidden",
          className
        )}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton className="flex h-6 shrink-0 items-center justify-center text-muted-foreground">
          <IconPlaceholder
            hugeicons="ArrowUp01Icon"
            lucide="ChevronUpIcon"
            tabler="IconChevronUp"
            phosphor="CaretUpIcon"
            remixicon="RiArrowUpSLine"
            aria-hidden
            className="size-4"
          />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="scroll-p-1.5 p-1.5">
          <MenuHighlight />
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex h-6 shrink-0 items-center justify-center text-muted-foreground">
          <IconPlaceholder
            hugeicons="ArrowDown01Icon"
            lucide="ChevronDownIcon"
            tabler="IconChevronDown"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
            aria-hidden
            className="size-4"
          />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectItem({
  className,
  children,
  detail,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & {
  /** Shown at the end of the row, but not in the trigger. */
  detail?: React.ReactNode
}) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(menuItemClasses, className)}
      {...props}
    >
      <span className={textClasses}>
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      </span>
      {detail != null && (
        <span
          data-slot="select-item-detail"
          className={cn(menuDetailClasses, "tabular-nums")}
        >
          {detail}
        </span>
      )}
      <span className={menuCheckClasses}>
        <SelectPrimitive.ItemIndicator>
          <MenuCheck />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn(menuLabelClasses, className)}
      {...props}
    />
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn(menuSeparatorClasses, className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
