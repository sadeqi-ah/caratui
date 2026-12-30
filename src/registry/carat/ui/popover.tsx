"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { menuWindowClasses } from "@/registry/carat/ui/dropdown-menu"

function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger(
  props: React.ComponentProps<typeof PopoverPrimitive.Trigger>
) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

/** Opens the popover next to this instead of the trigger. */
function PopoverAnchor(
  props: React.ComponentProps<typeof PopoverPrimitive.Anchor>
) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverClose(
  props: React.ComponentProps<typeof PopoverPrimitive.Close>
) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />
}

type Ids = {
  titleId: string
  descriptionId: string
  setHasTitle: (has: boolean) => void
  setHasDescription: (has: boolean) => void
}

const IdsContext = React.createContext<Ids | null>(null)

// What sits on a popover has to stand out from it, which the colors made for
// the page do not do in the dark.
const popoverColors =
  "[--accent:var(--surface-accent,color-mix(in_oklab,var(--popover)_93%,var(--popover-foreground)))] [--field:var(--surface-accent,color-mix(in_oklab,var(--popover)_93%,var(--popover-foreground)))] [--secondary-hover:color-mix(in_oklab,var(--popover)_82%,var(--popover-foreground))] [--secondary:var(--surface-accent,color-mix(in_oklab,var(--popover)_90%,var(--popover-foreground)))]"

/** A small window for a few controls. Give it a PopoverTitle or an aria-label. */
function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  collisionPadding = 8,
  container,
  children,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & {
  /** Where to render. The end of the body by default. */
  container?: React.ComponentProps<typeof PopoverPrimitive.Portal>["container"]
}) {
  const titleId = React.useId()
  const descriptionId = React.useId()
  const [hasTitle, setHasTitle] = React.useState(false)
  const [hasDescription, setHasDescription] = React.useState(false)
  const ids = React.useMemo(
    () => ({ titleId, descriptionId, setHasTitle, setHasDescription }),
    [titleId, descriptionId]
  )

  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        aria-labelledby={hasTitle ? titleId : undefined}
        aria-describedby={hasDescription ? descriptionId : undefined}
        className={cn(
          menuWindowClasses,
          popoverColors,
          "relative flex max-h-(--radix-popover-content-available-height) w-70 max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) flex-col gap-4 overflow-y-auto overscroll-contain p-4",
          className
        )}
        {...props}
      >
        <IdsContext.Provider value={ids}>{children}</IdsContext.Provider>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

/** Keeps the title and the description close together. */
function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const ids = React.useContext(IdsContext)
  const setHasTitle = ids?.setHasTitle

  React.useLayoutEffect(() => {
    setHasTitle?.(true)
    return () => setHasTitle?.(false)
  }, [setHasTitle])

  return (
    <h2
      id={ids?.titleId}
      data-slot="popover-title"
      className={cn("text-base/5 font-bold", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  const ids = React.useContext(IdsContext)
  const setHasDescription = ids?.setHasDescription

  React.useLayoutEffect(() => {
    setHasDescription?.(true)
    return () => setHasDescription?.(false)
  }, [setHasDescription])

  return (
    <p
      id={ids?.descriptionId}
      data-slot="popover-description"
      className={cn(
        "text-[15px]/5 font-medium text-pretty text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  popoverColors,
}
