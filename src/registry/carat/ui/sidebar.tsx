"use client"

import * as React from "react"
import { Dialog as DialogPrimitive, Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { BadgeCount, BadgeDot } from "@/registry/carat/ui/badge"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import { Button } from "@/registry/carat/ui/button"
import { overlayClasses } from "@/registry/carat/ui/dialog"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/carat/ui/tooltip"

type SidebarContextValue = {
  /** Null until someone decides. Then it depends on the width of the screen. */
  isOpen: boolean | null
  isDrawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  toggle: () => void
  sidebarRef: React.RefObject<HTMLDivElement | null>
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)
const DrawerContext = React.createContext(false)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context)
    throw new Error("This part must be used within a SidebarLayout.")
  return context
}

// Icons only. The labels need at least 10rem.
const narrow = 100

/**
 * Puts a Sidebar next to the page. The sidebar shows icons only from 768px, all
 * of it from 1024px, and slides in from the side on phones.
 */
function SidebarLayout({
  className,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: React.ComponentProps<"div"> & {
  open?: boolean
  /** Save what people choose in a cookie, and pass it here. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen ?? null)
  const [isDrawerOpen, setDrawerOpen] = React.useState(false)
  const sidebarRef = React.useRef<HTMLDivElement>(null)

  const context = React.useMemo(
    () => ({
      isOpen: open ?? ownOpen,
      isDrawerOpen,
      setDrawerOpen,
      sidebarRef,
      toggle: () => {
        const width = sidebarRef.current?.offsetWidth ?? 0
        // It takes no room on phones, where the drawer stands in for it.
        if (width === 0) return setDrawerOpen(!isDrawerOpen)
        const next = width < narrow
        setOwnOpen(next)
        onOpenChange?.(next)
      },
    }),
    [open, ownOpen, isDrawerOpen, onOpenChange]
  )

  return (
    <SidebarContext.Provider value={context}>
      <TooltipProvider>
        <div
          data-slot="sidebar-layout"
          className={cn("flex min-h-svh w-full", className)}
          {...props}
        />
      </TooltipProvider>
    </SidebarContext.Provider>
  )
}

const panelClasses =
  "@container/sidebar flex flex-col overflow-hidden bg-card text-card-foreground"

/** The main places of an app. Holds a header, the content and a footer. */
function Sidebar({
  className,
  label = "Main",
  container,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "ref"> & {
  /** The name of the drawer. */
  label?: string
  /** Where the drawer renders. The end of the body by default. */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}) {
  const { isOpen, isDrawerOpen, setDrawerOpen, sidebarRef } = useSidebar()

  return (
    <>
      <div
        data-slot="sidebar"
        data-surface="card"
        className={cn(
          panelClasses,
          "sticky top-0 h-svh shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none max-md:hidden",
          isOpen === null ? "w-17 lg:w-64" : isOpen ? "w-64" : "w-17",
          className
        )}
        {...props}
        ref={sidebarRef}
      >
        {children}
      </div>
      <DialogPrimitive.Root open={isDrawerOpen} onOpenChange={setDrawerOpen}>
        <DialogPrimitive.Portal container={container}>
          <DialogPrimitive.Overlay
            className={cn(
              overlayClasses,
              "[--window-ease:cubic-bezier(0.3,0.8,0.2,1)] [--window-from:-100%_0] [--window-opacity:1] [--window-time:400ms] [--window-to:-100%_0] md:hidden rtl:[--window-from:100%_0] rtl:[--window-to:100%_0]"
            )}
          >
            <DialogPrimitive.Content
              data-slot="sidebar-drawer"
              data-surface="card"
              aria-describedby={undefined}
              className={cn(
                panelClasses,
                "relative h-full w-69 max-w-[calc(100%-3rem)] rounded-e-[var(--radius-card,24px)] outline-hidden",
                "pt-[var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px))] pb-[var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px))]",
                "motion-safe:data-[state=closed]:animate-[window-out_var(--window-time)_var(--window-ease)_forwards] motion-safe:data-[state=open]:animate-[window-in_var(--window-time)_var(--window-ease)]",
                "motion-reduce:data-[state=closed]:animate-[window-fade-out_var(--window-time)_ease-out_forwards] motion-reduce:data-[state=open]:animate-[window-fade-in_var(--window-time)_ease-out]"
              )}
            >
              <DialogPrimitive.Title className="sr-only">
                {label}
              </DialogPrimitive.Title>
              <DrawerContext.Provider value={true}>
                {children}
              </DrawerContext.Provider>
            </DialogPrimitive.Content>
          </DialogPrimitive.Overlay>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  )
}

/** The logo and the button that closes the sidebar. */
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex h-18 shrink-0 items-center justify-center gap-2 px-3 @[10rem]/sidebar:justify-between @[10rem]/sidebar:ps-5",
        className
      )}
      {...props}
    />
  )
}

/** Hides what is in it while the sidebar only shows icons. */
function SidebarExpanded({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-expanded"
      className={cn(
        "hidden min-w-0 items-center gap-2 whitespace-nowrap @[10rem]/sidebar:flex",
        className
      )}
      {...props}
    />
  )
}

/** Opens and closes the sidebar. Put one in the page's header for phones. */
function SidebarTrigger({
  className,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children">) {
  const { toggle, setDrawerOpen } = useSidebar()
  const isInDrawer = React.useContext(DrawerContext)

  return (
    <Button
      type="button"
      data-slot="sidebar-trigger"
      size="icon-sm"
      variant="ghost"
      aria-label="Toggle sidebar"
      className={className}
      onClick={(event) => {
        onClick?.(event)
        if (isInDrawer) setDrawerOpen(false)
        else toggle()
      }}
      {...props}
    >
      <IconPlaceholder
        hugeicons="SidebarLeftIcon"
        lucide="PanelLeftIcon"
        tabler="IconLayoutSidebar"
        phosphor="SidebarSimpleIcon"
        remixicon="RiSideBarLine"
        aria-hidden
        className="rtl:-scale-x-100"
      />
    </Button>
  )
}

/** Scrolls between the header and the footer. Holds groups. */
function SidebarContent({
  className,
  children,
  ...props
}: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar-content"
      aria-label="Main"
      className={cn(
        "relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-3 pb-3",
        className
      )}
      {...props}
    >
      <div className="group/sidebar-list relative flex flex-col gap-3">
        <BlobIndicator
          active="[aria-current=page]"
          items="[data-slot=sidebar-item]"
          className="rounded-[var(--radius-row,18px)]"
        />
        <HoverHighlight
          items="[data-slot=sidebar-item]:not([aria-current=page])"
          className="rounded-[var(--radius-row,18px)]"
        />
        {children}
      </div>
    </nav>
  )
}

function SidebarGroup({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label?: string }) {
  return (
    <div
      data-slot="sidebar-group"
      role="group"
      aria-label={label}
      className={cn("flex flex-col", className)}
      {...props}
    >
      {label && (
        <div
          aria-hidden
          className="hidden px-3 pt-1 pb-1.5 text-[13px]/[18px] font-semibold whitespace-nowrap text-muted-foreground @[10rem]/sidebar:block"
        >
          {label}
        </div>
      )}
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  )
}

function SidebarItem({
  className,
  asChild = false,
  active = false,
  icon,
  badge,
  tooltipContainer,
  onClick,
  children,
  ...props
}: React.ComponentProps<"a"> & {
  /** Use the link of your router. */
  asChild?: boolean
  active?: boolean
  icon: React.ReactNode
  /** True shows a dot, a number shows a count. */
  badge?: boolean | number
  /** Where the name renders while only icons show. */
  tooltipContainer?: React.ComponentProps<typeof TooltipContent>["container"]
}) {
  const { setDrawerOpen, sidebarRef } = useSidebar()
  const isInDrawer = React.useContext(DrawerContext)
  const [isTipOpen, setTipOpen] = React.useState(false)
  // With asChild the text is inside the link that was passed.
  const link = (asChild ? children : <a>{children}</a>) as React.ReactElement<{
    children?: React.ReactNode
  }>
  const text = link.props.children
  const isNew = typeof badge === "number" ? badge > 0 : badge

  return (
    <li>
      <Tooltip
        open={isTipOpen}
        onOpenChange={(open) => {
          const width = sidebarRef.current?.offsetWidth ?? 0
          setTipOpen(open && !isInDrawer && width < narrow)
        }}
      >
        <TooltipTrigger asChild>
          <Slot.Root
            data-slot="sidebar-item"
            aria-current={active ? "page" : undefined}
            onClick={(event) => {
              onClick?.(event as React.MouseEvent<HTMLAnchorElement>)
              if (isInDrawer) setDrawerOpen(false)
            }}
            className={cn(
              "relative flex h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-row,18px)] px-3 text-[15px]/5 font-bold whitespace-nowrap text-muted-foreground inset-ring-ring outline-hidden transition-colors duration-150 select-none focus-visible:inset-ring-2",
              "not-aria-[current=page]:hover:text-foreground",
              "aria-[current=page]:text-[color:var(--primary-tint-foreground,var(--primary))]",
              "group-not-data-indicator/sidebar-list:aria-[current=page]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
              className
            )}
            {...props}
          >
            {React.cloneElement(
              link,
              undefined,
              <>
                <span
                  aria-hidden
                  className="relative shrink-0 [&>svg:not([class*='size-'])]:size-5"
                >
                  {icon}
                  {isNew && (
                    <BadgeDot className="absolute -end-0.5 -top-0.5 @[10rem]/sidebar:hidden" />
                  )}
                </span>
                {/* Read out loud even when only the icon shows. */}
                <span className="min-w-0 flex-1 truncate @max-[10rem]/sidebar:sr-only">
                  {text}
                </span>
                {typeof badge === "number" ? (
                  <BadgeCount
                    count={badge}
                    className="@max-[10rem]/sidebar:sr-only"
                  />
                ) : (
                  badge && (
                    <BadgeDot className="@max-[10rem]/sidebar:hidden" />
                  )
                )}
              </>
            )}
          </Slot.Root>
        </TooltipTrigger>
        <TooltipContent side="right" container={tooltipContainer}>
          {text}
        </TooltipContent>
      </Tooltip>
    </li>
  )
}

/** Whose account this is, and a menu for it. */
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(
        "flex shrink-0 items-center justify-center gap-2.5 p-4 @[10rem]/sidebar:justify-start @[10rem]/sidebar:px-5",
        className
      )}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarExpanded,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
}
