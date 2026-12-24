"use client"

import * as React from "react"
import {
  Accordion as AccordionPrimitive,
  Dialog as DialogPrimitive,
  NavigationMenu as NavPrimitive,
  Slot,
} from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import { Button } from "@/registry/carat/ui/button"
import { menuWindowClasses } from "@/registry/carat/ui/dropdown-menu"
import { ScrollFade } from "@/registry/carat/ui/scroll-fade"

const BrandContext = React.createContext<React.ReactNode>(null)

// The links are written once and shown twice: in the bar, and in the menu that
// fills the page when the bar is too narrow for them.
const PageMenuContext = React.createContext<{ close: () => void } | null>(null)

/**
 * The top of a website. It looks at its own width, not at the screen's, to
 * decide if the links fit.
 */
function TopNav({
  className,
  brand,
  children,
  ...props
}: React.ComponentProps<"header"> & {
  /** The logo, as a link to the first page. Also shown in the phone's menu. */
  brand: React.ReactNode
}) {
  return (
    <header
      data-slot="top-nav"
      className={cn(
        "@container/top-nav sticky top-0 z-30 w-full bg-background text-foreground",
        className
      )}
      {...props}
    >
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-2 px-4 @3xl/top-nav:h-16 @3xl/top-nav:gap-6 @3xl/top-nav:px-6">
        <div data-slot="top-nav-brand" className={brandClasses}>
          {brand}
        </div>
        <BrandContext.Provider value={brand}>{children}</BrandContext.Provider>
      </div>
      <ScrollFade />
    </header>
  )
}

const brandClasses =
  "flex shrink-0 items-center text-xl/7 font-extrabold [&>a]:flex [&>a]:items-center [&>a]:gap-2 [&>a]:rounded-lg [&>a]:outline-offset-4 [&>a]:outline-ring [&>a]:focus-visible:outline-2"

/** Holds TopNavLink and TopNavMenu. */
function TopNavLinks({
  className,
  footer,
  menuLabel = "Menu",
  closeLabel = "Close",
  container,
  children,
}: {
  className?: string
  /** At the bottom of the phone's menu, such as a wide button. */
  footer?: React.ReactNode
  menuLabel?: string
  closeLabel?: string
  /** Where the phone's menu renders. The end of the body by default. */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
  children: React.ReactNode
}) {
  const brand = React.useContext(BrandContext)
  const [open, setOpen] = React.useState(false)
  const pageMenu = React.useMemo(() => ({ close: () => setOpen(false) }), [])

  return (
    <>
      <NavPrimitive.Root
        data-slot="top-nav-links"
        delayDuration={100}
        className={cn("hidden min-w-0 @3xl/top-nav:block", className)}
      >
        <NavPrimitive.List className="group/top-nav-list relative flex gap-1">
          <BlobIndicator
            as="li"
            active="[data-slot=top-nav-link][aria-current=page]"
            items="[data-slot=top-nav-link]"
          />
          {children}
        </NavPrimitive.List>
      </NavPrimitive.Root>

      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Trigger asChild>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={menuLabel}
            className="order-last -me-1.5 not-has-[~[data-slot=top-nav-actions]]:ms-auto @3xl/top-nav:hidden"
          >
            <IconPlaceholder
              hugeicons="Menu01Icon"
              lucide="MenuIcon"
              tabler="IconMenu2"
              phosphor="ListIcon"
              remixicon="RiMenuLine"
              aria-hidden
              className="size-5"
            />
          </Button>
        </DialogPrimitive.Trigger>
        <DialogPrimitive.Portal container={container}>
          <DialogPrimitive.Content
            data-slot="top-nav-page-menu"
            aria-describedby={undefined}
            className="fixed inset-0 z-50 flex flex-col bg-background text-foreground outline-hidden data-[state=closed]:animate-[window-fade-out_150ms_ease-in_forwards] data-[state=open]:animate-[window-fade-in_200ms_ease-out]"
          >
            <DialogPrimitive.Title className="sr-only">
              {menuLabel}
            </DialogPrimitive.Title>
            <div className="flex h-14 shrink-0 items-center justify-between px-4">
              <div className={brandClasses} onClick={pageMenu.close}>
                {brand}
              </div>
              <DialogPrimitive.Close asChild>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={closeLabel}
                  className="-me-1.5"
                >
                  <IconPlaceholder
                    hugeicons="Cancel01Icon"
                    lucide="XIcon"
                    tabler="IconX"
                    phosphor="XIcon"
                    remixicon="RiCloseLine"
                    aria-hidden
                    className="size-5"
                  />
                </Button>
              </DialogPrimitive.Close>
            </div>
            <PageMenuContext.Provider value={pageMenu}>
              <AccordionPrimitive.Root type="single" collapsible asChild>
                <nav
                  aria-label={menuLabel}
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-4 pb-6"
                >
                  <ul className="flex flex-col gap-0.5">{children}</ul>
                </nav>
              </AccordionPrimitive.Root>
            </PageMenuContext.Provider>
            {footer && (
              <div
                onClick={pageMenu.close}
                className="flex shrink-0 flex-col gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))]"
              >
                {footer}
              </div>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  )
}

const barLinkClasses =
  "relative flex h-10 cursor-pointer items-center gap-1 rounded-full px-3.5 text-[15px]/5 font-bold whitespace-nowrap text-muted-foreground inset-ring-ring outline-hidden transition-colors duration-150 select-none hover:text-foreground focus-visible:inset-ring-2"

const pageLinkClasses =
  "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[18px] px-3 text-start text-[17px]/5 font-bold inset-ring-ring outline-hidden transition-colors duration-150 active:bg-accent focus-visible:inset-ring-2"

type LinkProps = React.ComponentProps<"a"> & {
  /** Use the link of your router. */
  asChild?: boolean
  active?: boolean
}

function TopNavLink({
  className,
  asChild = false,
  active = false,
  onClick,
  ...props
}: LinkProps) {
  const pageMenu = React.useContext(PageMenuContext)
  const Comp = asChild ? Slot.Root : "a"

  if (pageMenu)
    return (
      <li>
        <Comp
          data-slot="top-nav-link"
          aria-current={active ? "page" : undefined}
          onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
            onClick?.(event)
            pageMenu.close()
          }}
          className={cn(
            pageLinkClasses,
            "aria-[current=page]:text-[color:var(--primary-tint-foreground,var(--primary))]",
            className
          )}
          {...props}
        />
      </li>
    )

  return (
    <NavPrimitive.Item>
      <NavPrimitive.Link asChild active={active} onClick={onClick}>
        <Comp
          data-slot="top-nav-link"
          className={cn(
            barLinkClasses,
            "not-aria-[current=page]:hover:bg-accent aria-[current=page]:text-[color:var(--primary-tint-foreground,var(--primary))]",
            "group-not-data-indicator/top-nav-list:aria-[current=page]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
            className
          )}
          {...props}
        />
      </NavPrimitive.Link>
    </NavPrimitive.Item>
  )
}

/** A word in the bar that opens a panel of links. Holds TopNavMenuItem. */
function TopNavMenu({
  className,
  label,
  children,
}: {
  className?: string
  label: React.ReactNode
  children: React.ReactNode
}) {
  const id = React.useId()
  const chevron = (
    <IconPlaceholder
      hugeicons="ArrowDown01Icon"
      lucide="ChevronDownIcon"
      tabler="IconChevronDown"
      phosphor="CaretDownIcon"
      remixicon="RiArrowDownSLine"
      aria-hidden
      className="size-4 shrink-0 transition-[rotate] duration-200 group-data-[state=open]/trigger:rotate-180 motion-reduce:transition-none"
    />
  )

  if (React.useContext(PageMenuContext))
    return (
      <AccordionPrimitive.Item value={id} asChild>
        <li>
          <AccordionPrimitive.Header asChild>
            <div>
              <AccordionPrimitive.Trigger
                className={cn(pageLinkClasses, "group/trigger justify-between")}
              >
                {label}
                {chevron}
              </AccordionPrimitive.Trigger>
            </div>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="overflow-hidden motion-safe:data-[state=closed]:animate-[accordion-close_200ms_cubic-bezier(0.25,1,0.5,1)_forwards] motion-safe:data-[state=open]:animate-[accordion-open_250ms_cubic-bezier(0.25,1,0.5,1)]">
            <ul className="flex flex-col ps-2">{children}</ul>
          </AccordionPrimitive.Content>
        </li>
      </AccordionPrimitive.Item>
    )

  return (
    <NavPrimitive.Item className="relative">
      <NavPrimitive.Trigger
        data-slot="top-nav-menu"
        className={cn(
          barLinkClasses,
          "group/trigger hover:bg-accent data-[state=open]:bg-accent data-[state=open]:text-foreground"
        )}
      >
        {label}
        {chevron}
      </NavPrimitive.Trigger>
      <NavPrimitive.Content
        data-slot="top-nav-panel"
        className={cn(
          menuWindowClasses,
          // Reaches up to the bar, so the pointer can cross the gap.
          "absolute start-0 top-[calc(100%+0.75rem)] w-144 max-w-[calc(100vw-2rem)] origin-top p-2 before:absolute before:inset-x-0 before:-top-3 before:h-3",
          className
        )}
      >
        <ul className="grid grid-cols-2 gap-x-1">{children}</ul>
      </NavPrimitive.Content>
    </NavPrimitive.Item>
  )
}

function TopNavMenuItem({
  className,
  asChild = false,
  active = false,
  icon,
  description,
  onClick,
  children,
  ...props
}: LinkProps & {
  icon?: React.ReactNode
  /** Left out in the phone's menu. */
  description?: React.ReactNode
}) {
  const pageMenu = React.useContext(PageMenuContext)
  // With asChild the text is inside the link that was passed.
  const link = (asChild ? children : <a>{children}</a>) as React.ReactElement<{
    children?: React.ReactNode
  }>
  const text = link.props.children

  if (pageMenu)
    return (
      <li>
        <Slot.Root
          data-slot="top-nav-menu-item"
          aria-current={active ? "page" : undefined}
          onClick={(event) => {
            onClick?.(event as React.MouseEvent<HTMLAnchorElement>)
            pageMenu.close()
          }}
          className={cn(
            pageLinkClasses,
            "text-base/5 font-medium [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-[color:var(--primary-tint-foreground,var(--primary))]",
            className
          )}
          {...props}
        >
          {React.cloneElement(
            link,
            undefined,
            <>
              {icon}
              {text}
            </>
          )}
        </Slot.Root>
      </li>
    )

  return (
    <li>
      <NavPrimitive.Link asChild active={active} onClick={onClick}>
        <Slot.Root
          data-slot="top-nav-menu-item"
          className={cn(
            "flex min-h-16 cursor-pointer items-center gap-3 rounded-[18px] px-3 py-2 inset-ring-ring outline-hidden transition-colors duration-150 hover:bg-[var(--surface-accent,var(--accent))] focus-visible:inset-ring-2",
            className
          )}
          {...props}
        >
          {React.cloneElement(
            link,
            undefined,
            <>
              {icon && (
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5"
                >
                  {icon}
                </span>
              )}
              <span className="flex min-w-0 flex-col">
                <span className="text-base/5 font-semibold">{text}</span>
                {description && (
                  <span className="text-[13px]/[18px] font-medium text-muted-foreground">
                    {description}
                  </span>
                )}
              </span>
            </>
          )}
        </Slot.Root>
      </NavPrimitive.Link>
    </li>
  )
}

/** At the end of the bar. Keep it to one small button on phones. */
function TopNavActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="top-nav-actions"
      className={cn("ms-auto flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  )
}

export {
  TopNav,
  TopNavActions,
  TopNavLink,
  TopNavLinks,
  TopNavMenu,
  TopNavMenuItem,
}
