"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { ContextMenu as MenuPrimitive } from "radix-ui"
import { useComposedRefs } from "radix-ui/internal"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  DropdownMenuDescription as ContextMenuDescription,
  DropdownMenuShortcut as ContextMenuShortcut,
  MenuCheck,
  MenuHighlight,
  getStackedOffsets,
  menuCheckClasses,
  menuItemClasses,
  menuLabelClasses,
  menuSeparatorClasses,
  menuWindowClasses,
} from "@/registry/carat/ui/dropdown-menu"

// What a finger holds, and where.
type Held = { row: DOMRect; radius: number; x: number; y: number }

type HeldContextValue = {
  open: boolean
  held: Held | null
  /** Says what the menu is for if it opens now. Null for a mouse or a key. */
  aim: (held: Held | null) => void
  /** Whether the finger that let go had opened the menu. */
  release: () => boolean
  clear: () => void
}

const HeldContext = React.createContext<HeldContextValue | null>(null)

function useHeld() {
  const context = React.useContext(HeldContext)
  if (!context)
    throw new Error("This part must be used within a ContextMenu.")
  return context
}

/**
 * The menu of a right click. On touch screens it opens by holding, stays next
 * to what is held, and dims the rest. Offer the same actions in another place
 * too, since nothing on the screen tells people that it is here.
 */
function ContextMenu({
  onOpenChange,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Root>) {
  const aimedRef = React.useRef<Held | null>(null)
  const openedRef = React.useRef(false)
  const [open, setOpen] = React.useState(false)
  const [held, setHeld] = React.useState<Held | null>(null)

  const context = React.useMemo(
    () => ({
      open,
      held,
      aim: (next: Held | null) => {
        aimedRef.current = next
        openedRef.current = false
      },
      release: () => {
        const opened = openedRef.current
        openedRef.current = false
        return opened
      },
      clear: () => setHeld(null),
    }),
    [open, held]
  )

  return (
    <HeldContext.Provider value={context}>
      <MenuPrimitive.Root
        data-slot="context-menu"
        {...props}
        onOpenChange={(next) => {
          if (next) {
            setHeld(aimedRef.current)
            openedRef.current = aimedRef.current !== null
          }
          setOpen(next)
          onOpenChange?.(next)
        }}
      />
    </HeldContext.Provider>
  )
}

/** Use asChild to give the menu to a row or a card without another element. */
function ContextMenuTrigger({
  className,
  onPointerDown,
  onContextMenu,
  onClickCapture,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Trigger>) {
  const { aim, release } = useHeld()
  const pointerRef = React.useRef("")

  const aimAt = (event: React.MouseEvent<HTMLElement>, pointer: string) => {
    if (pointer !== "touch" && pointer !== "pen") return aim(null)
    const element = event.currentTarget
    aim({
      row: element.getBoundingClientRect(),
      radius: Math.max(
        18,
        parseFloat(getComputedStyle(element).borderTopLeftRadius)
      ),
      x: event.clientX,
      y: event.clientY,
    })
  }

  return (
    <MenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={cn("pointer-coarse:select-none", className)}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        pointerRef.current = event.pointerType
        aimAt(event, event.pointerType)
      }}
      onContextMenu={(event) => {
        onContextMenu?.(event)
        // Browsers that say nothing here are told by the press before it.
        const { pointerType } = event.nativeEvent as PointerEvent
        aimAt(event, pointerType ?? pointerRef.current)
      }}
      onClickCapture={(event) => {
        onClickCapture?.(event)
        // Letting go after holding is not a press.
        if (!release()) return
        event.preventDefault()
        event.stopPropagation()
      }}
    />
  )
}

type Container = React.ComponentProps<typeof MenuPrimitive.Portal>["container"]

// The menu is placed from the finger. This moves it to the edge of what is
// held, on the side with room for it.
function getHeldOffsets(menu: HTMLElement, { row, x, y }: Held, gap: number) {
  const below = window.innerHeight - row.bottom
  const isBelow = below >= menu.scrollHeight + gap * 2 || below >= row.top
  const isRtl = getComputedStyle(menu).direction === "rtl"

  return {
    side: isBelow ? "bottom" : "top",
    sideOffset: (isBelow ? row.bottom - y : y - row.top) + gap,
    align: "start",
    alignOffset: isRtl ? x - row.right : row.left - x,
  } as const
}

function ContextMenuContent({
  ref,
  className,
  collisionPadding = 8,
  container,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Content> & {
  /** Where to render. The end of the body by default. */
  container?: Container
}) {
  const { open, held, clear } = useHeld()
  const [offsets, setOffsets] = React.useState<ReturnType<
    typeof getHeldOffsets
  > | null>(null)
  // Runs each time the menu opens, before it is painted.
  const measure = React.useCallback(
    (menu: HTMLElement | null) => {
      if (menu) setOffsets(held && getHeldOffsets(menu, held, 8))
    },
    [held]
  )
  const composedRef = useComposedRefs(ref, measure)

  return (
    <>
      {held &&
        createPortal(
          <Spotlight held={held} open={open} onGone={clear} />,
          container ?? document.body
        )}
      <MenuPrimitive.Portal container={container}>
        <MenuPrimitive.Content
          data-slot="context-menu-content"
          ref={composedRef}
          collisionPadding={collisionPadding}
          {...offsets}
          className={cn(
            menuWindowClasses,
            "relative max-h-(--radix-context-menu-content-available-height) max-w-[calc(100vw-1rem)] min-w-60 origin-(--radix-context-menu-content-transform-origin) scroll-p-1.5 overflow-x-hidden overflow-y-auto p-1.5",
            className
          )}
          {...props}
        >
          <MenuHighlight />
          {children}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </>
  )
}

// A box around what is held, whose shadow is large enough to dim the rest.
function Spotlight({
  held: { row, radius },
  open,
  onGone,
}: {
  held: Held
  open: boolean
  onGone: () => void
}) {
  return (
    <div
      aria-hidden
      data-slot="context-menu-spotlight"
      onTransitionEnd={() => {
        if (!open) onGone()
      }}
      style={{
        left: row.left,
        top: row.top,
        width: row.width,
        height: row.height,
        borderRadius: radius,
      }}
      className={cn(
        "pointer-events-none fixed z-40 shadow-[0_0_0_200vmax_var(--overlay,rgb(0_0_0/0.5))] transition-opacity duration-200 ease-out starting:opacity-0",
        !open && "opacity-0"
      )}
    />
  )
}

function ContextMenuGroup(
  props: React.ComponentProps<typeof MenuPrimitive.Group>
) {
  return <MenuPrimitive.Group data-slot="context-menu-group" {...props} />
}

function ContextMenuItem({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Item> & {
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="context-menu-item"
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

function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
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

function ContextMenuRadioGroup(
  props: React.ComponentProps<typeof MenuPrimitive.RadioGroup>
) {
  return (
    <MenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
  )
}

function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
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

function ContextMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return (
    <MenuPrimitive.Label
      data-slot="context-menu-label"
      className={cn(menuLabelClasses, className)}
      {...props}
    />
  )
}

function ContextMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return (
    <MenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn(menuSeparatorClasses, className)}
      {...props}
    />
  )
}

function ContextMenuSub(props: React.ComponentProps<typeof MenuPrimitive.Sub>) {
  return <MenuPrimitive.Sub data-slot="context-menu-sub" {...props} />
}

function ContextMenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.SubTrigger>) {
  return (
    <MenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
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

function ContextMenuSubContent({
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
        data-slot="context-menu-sub-content"
        ref={composedRef}
        sideOffset={stacked?.sideOffset ?? sideOffset}
        alignOffset={stacked?.alignOffset ?? alignOffset}
        collisionPadding={collisionPadding}
        className={cn(
          menuWindowClasses,
          "relative max-h-(--radix-context-menu-content-available-height) max-w-[calc(100vw-1rem)] min-w-45 origin-(--radix-context-menu-content-transform-origin) scroll-p-1.5 overflow-x-hidden overflow-y-auto p-1.5",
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
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuDescription,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
