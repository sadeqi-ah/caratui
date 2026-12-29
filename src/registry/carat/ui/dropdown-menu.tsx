"use client"

import * as React from "react"
import { DropdownMenu as MenuPrimitive } from "radix-ui"
import { useComposedRefs } from "radix-ui/internal"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { RowHighlight } from "@/registry/carat/ui/row-highlight"

// The floating window of a menu, also used by the select. It grows out of the
// side it opens from, and only fades when reduced motion is on.
const menuWindowClasses = [
  "z-50 rounded-[var(--radius-card,24px)] bg-popover text-popover-foreground [backdrop-filter:var(--glass,none)] shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12)),inset_0_1px_0_var(--glass-edge,transparent),inset_0_0_0_1px_var(--glass-rim,transparent)] outline-hidden",
  "[--menu-scale:0.95] motion-reduce:[--menu-scale:1] data-[state=closed]:animate-[menu-out_100ms_ease-in_forwards] data-[state=open]:animate-[menu-in_150ms_cubic-bezier(0.25,1,0.5,1)]",
]

const menuItemClasses = [
  "relative flex min-h-11 w-full cursor-default items-center gap-3 rounded-[var(--radius-row,18px)] px-3 py-2.5 text-start text-base/5 font-semibold outline-hidden select-none",
  "data-highlighted:not-data-[variant=destructive]:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-40",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&>svg]:not-[[class*='size-']]:size-5 [&>svg]:not-[[class*='text-']]:text-muted-foreground",
]

const menuLabelClasses =
  "relative px-3 pt-2 pb-1 text-[13px]/[18px] font-bold text-muted-foreground"

// A band in the color of the page behind, from edge to edge.
const menuSeparatorClasses =
  "pointer-events-none -mx-1.5 my-1.5 h-1.5 bg-[var(--surface,var(--muted))]"

const menuDetailClasses =
  "ms-auto shrink-0 text-[15px]/5 font-medium text-muted-foreground"

// Always takes its place, so what is before it lines up between rows.
const menuCheckClasses =
  "ms-auto flex size-5 shrink-0 items-center justify-center text-[color:var(--link,var(--primary))] [[data-slot$=-detail]~&]:ms-0"

function MenuHighlight() {
  return (
    <RowHighlight className="bg-[var(--surface-accent,var(--accent))]" />
  )
}

function MenuCheck() {
  return (
    <IconPlaceholder
      hugeicons="Tick02Icon"
      lucide="CheckIcon"
      tabler="IconCheck"
      phosphor="CheckIcon"
      remixicon="RiCheckLine"
      aria-hidden
      className="size-5"
    />
  )
}

function DropdownMenu(props: React.ComponentProps<typeof MenuPrimitive.Root>) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuTrigger(
  props: React.ComponentProps<typeof MenuPrimitive.Trigger>
) {
  return (
    <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
  )
}

type Container = React.ComponentProps<typeof MenuPrimitive.Portal>["container"]

function DropdownMenuContent({
  className,
  align = "start",
  sideOffset = 8,
  collisionPadding = 8,
  container,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Content> & {
  /** Where to render. The end of the body by default. */
  container?: Container
}) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          menuWindowClasses,
          "relative max-h-(--radix-dropdown-menu-content-available-height) max-w-(--radix-dropdown-menu-content-available-width) min-w-55 origin-(--radix-dropdown-menu-content-transform-origin) scroll-p-1.5 overflow-x-hidden overflow-y-auto p-1.5",
          className
        )}
        {...props}
      >
        <MenuHighlight />
        {children}
      </MenuPrimitive.Content>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup(
  props: React.ComponentProps<typeof MenuPrimitive.Group>
) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuItem({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Item> & {
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        menuItemClasses,
        "data-[variant=destructive]:text-[color:var(--danger,var(--destructive))] data-[variant=destructive]:[&>svg]:text-current!",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(menuItemClasses, className)}
      {...props}
    >
      {children}
      <span className={menuCheckClasses}>
        <MenuPrimitive.ItemIndicator>
          <MenuCheck />
        </MenuPrimitive.ItemIndicator>
      </span>
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup(
  props: React.ComponentProps<typeof MenuPrimitive.RadioGroup>
) {
  return (
    <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(menuItemClasses, className)}
      {...props}
    >
      {children}
      <span className={menuCheckClasses}>
        <MenuPrimitive.ItemIndicator>
          <MenuCheck />
        </MenuPrimitive.ItemIndicator>
      </span>
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return (
    <MenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={cn(menuLabelClasses, className)}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(menuSeparatorClasses, className)}
      {...props}
    />
  )
}

/** A second line. Put it in one span with the text it explains. */
function DropdownMenuDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-description"
      className={cn(
        "mt-0.5 block text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

/** A value or a keyboard shortcut at the end of the row. */
function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-detail"
      className={cn(menuDetailClasses, className)}
      {...props}
    />
  )
}

function DropdownMenuSub(props: React.ComponentProps<typeof MenuPrimitive.Sub>) {
  return <MenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.SubTrigger>) {
  return (
    <MenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(menuItemClasses, className)}
      {...props}
    >
      {children}
      <IconPlaceholder
        hugeicons="ArrowRight01Icon"
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        aria-hidden
        className="ms-auto size-4 rtl:rotate-180 [[data-slot$=-detail]~&]:ms-0"
      />
    </MenuPrimitive.SubTrigger>
  )
}

// Where a submenu goes when neither side of its row has room for it, as on a
// phone: over the menu, right below the row. Null when a side has room.
function getStackedOffsets(submenu: HTMLElement, gap: number, padding: number) {
  const trigger = document.getElementById(
    submenu.getAttribute("aria-labelledby") ?? ""
  )
  if (!trigger) return null

  const row = trigger.getBoundingClientRect()
  const width = submenu.offsetWidth
  const screen = document.documentElement.clientWidth
  const room = Math.max(row.left, screen - row.right)
  if (room >= width + gap + padding) return null

  // It lines up with the end of the row, unless it would leave the screen.
  const isRtl = getComputedStyle(trigger).direction === "rtl"
  const space = (isRtl ? screen - row.left : row.right) - padding
  return { sideOffset: -Math.min(width, space), alignOffset: row.height + 2 }
}

function DropdownMenuSubContent({
  ref,
  className,
  sideOffset = 10,
  alignOffset = -6,
  collisionPadding = 8,
  container,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.SubContent> & {
  /** Where to render. The end of the body by default. */
  container?: Container
}) {
  const [stacked, setStacked] =
    React.useState<ReturnType<typeof getStackedOffsets>>(null)
  // Runs each time the submenu opens, before it is painted.
  const measure = React.useCallback(
    (submenu: HTMLElement | null) => {
      if (!submenu) return
      const padding = typeof collisionPadding === "number" ? collisionPadding : 0
      setStacked(getStackedOffsets(submenu, sideOffset, padding))
    },
    [sideOffset, collisionPadding]
  )
  const composedRef = useComposedRefs(ref, measure)

  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        ref={composedRef}
        sideOffset={stacked?.sideOffset ?? sideOffset}
        alignOffset={stacked?.alignOffset ?? alignOffset}
        collisionPadding={collisionPadding}
        className={cn(
          menuWindowClasses,
          "relative max-h-(--radix-dropdown-menu-content-available-height) max-w-[calc(100vw-1rem)] min-w-45 origin-(--radix-dropdown-menu-content-transform-origin) scroll-p-1.5 overflow-x-hidden overflow-y-auto p-1.5",
          className
        )}
        {...props}
      >
        <MenuHighlight />
        {children}
      </MenuPrimitive.SubContent>
    </MenuPrimitive.Portal>
  )
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuDescription,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  getStackedOffsets,
  MenuCheck,
  MenuHighlight,
  menuCheckClasses,
  menuDetailClasses,
  menuItemClasses,
  menuLabelClasses,
  menuSeparatorClasses,
  menuWindowClasses,
}
