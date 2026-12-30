"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"

/**
 * An app whose side column is a few separate cards. From 960px they stay beside
 * the page. In less room they become the top of it: the first card, then a bar
 * of tabs with the account at its end. Set --screen-height where the app is not
 * as tall as the window.
 */
function SideCardsLayout({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="side-cards-layout"
      className={cn(
        "group/side-cards @container/side-cards w-full [--side-top:calc(0.5rem+var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px)))]",
        className
      )}
      {...props}
    >
      <div className="mx-auto flex max-w-340 flex-wrap items-start gap-y-3 p-2 pt-(--side-top) @min-[60rem]/side-cards:flex-nowrap @min-[60rem]/side-cards:gap-4 @min-[60rem]/side-cards:p-6">
        {children}
      </div>
    </div>
  )
}

/** Holds the cards. What is in the footer stays at the bottom. */
function SideCards({
  className,
  footer,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** An AccountCard. */
  footer?: React.ReactNode
}) {
  return (
    <div
      data-slot="side-cards"
      className={cn(
        "contents @min-[60rem]/side-cards:sticky @min-[60rem]/side-cards:top-6 @min-[60rem]/side-cards:flex @min-[60rem]/side-cards:h-[calc(var(--screen-height,100svh)-3rem)] @min-[60rem]/side-cards:w-80 @min-[60rem]/side-cards:shrink-0 @min-[60rem]/side-cards:flex-col @min-[60rem]/side-cards:gap-4",
        // The bar of tabs goes on into the account.
        footer && "[--bar-end:0px]",
        className
      )}
      {...props}
    >
      <div className="contents @min-[60rem]/side-cards:relative @min-[60rem]/side-cards:flex @min-[60rem]/side-cards:min-h-0 @min-[60rem]/side-cards:flex-1 @min-[60rem]/side-cards:flex-col @min-[60rem]/side-cards:gap-4 @min-[60rem]/side-cards:overflow-y-auto @min-[60rem]/side-cards:overscroll-contain @min-[60rem]/side-cards:rounded-[calc(var(--radius-card,24px)+2px)] @min-[60rem]/side-cards:[--side-top:0px] @min-[60rem]/side-cards:[scrollbar-width:none]">
        {children}
      </div>
      {footer}
    </div>
  )
}

/** The page beside the cards. */
function SideCardsMain({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="side-cards-main"
      className={cn(
        "flex min-w-0 basis-full flex-col gap-4 @max-[60rem]/side-cards:gap-3 @min-[60rem]/side-cards:flex-1",
        className
      )}
      {...props}
    />
  )
}

function getScroller(element: HTMLElement | null): HTMLElement | null {
  if (!element || element === document.body) return null
  const { overflowY } = getComputedStyle(element)
  return overflowY === "auto" || overflowY === "scroll"
    ? element
    : getScroller(element.parentElement)
}

// The height of the folded card.
const foldedHeight = 64

/**
 * The first card: one number of the shop, bot or wallet that is open. It folds
 * to its last row, the picker, while what is under it scrolls. Nothing jumps,
 * because the card keeps its size: it slides out at the top, and is cut off
 * there. Needs a SummaryCardPicker.
 */
function SummaryCard({
  className,
  folded = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Folds it for good, such as on a page with a long list. */
  folded?: boolean
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const place = ref.current
    const card = place?.firstElementChild as HTMLElement | null
    if (!place || !card) return

    const update = () => {
      const full = card.offsetHeight
      // Nothing to measure while it is hidden.
      if (!full) return
      place.style.setProperty("--full-height", `${full}px`)
      const box = place.getBoundingClientRect()
      const scroller = getScroller(place.parentElement)
      const top =
        (scroller?.getBoundingClientRect().top ?? 0) +
        (parseFloat(getComputedStyle(place).getPropertyValue("top")) || 0) +
        box.height -
        foldedHeight
      const room = Math.max(1, full - foldedHeight)
      const cut = Math.min(
        room,
        Math.max(0, full - box.height + Math.max(0, top - box.top))
      )
      card.style.setProperty("--cut", `${cut}px`)
      card.style.setProperty("--fold", String(cut / room))
    }

    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    update()
    // Scrolling does not bubble, but it can be caught on its way down.
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    })
    const resizes = new ResizeObserver(update)
    resizes.observe(place)
    resizes.observe(card)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("scroll", onScroll, { capture: true })
      resizes.disconnect()
    }
  }, [])

  return (
    <div
      ref={ref}
      data-slot="summary-card"
      data-folded={folded ? "" : undefined}
      className={cn(
        "sticky isolate z-10 grid w-full grid-cols-1 @min-[60rem]/side-cards:z-30 shrink-0 content-end [--card-height:var(--full-height,auto)] data-folded:[--card-height:4rem]",
        "top-[calc(var(--side-top)+4rem-var(--full-height,4rem))] h-(--card-height) transition-[height] duration-350 ease-[cubic-bezier(0.25,1,0.5,1)] data-folded:top-(--side-top) motion-reduce:transition-none",
        // Hides what scrolls by above the card and behind its corners, and all
        // around the bar of tabs under it.
        "before:absolute before:inset-x-0 before:bottom-8 before:-z-1 before:h-[calc(2rem+var(--side-top))] before:bg-background @max-[60rem]/side-cards:has-[+[data-slot=side-menu]]:before:-bottom-18 @max-[60rem]/side-cards:has-[+[data-slot=side-menu]]:before:h-[calc(8.5rem+var(--side-top))]",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex flex-col gap-1 rounded-[calc(var(--radius-card,24px)+2px)] bg-primary p-4 text-primary-foreground [--cut:0px] [--fold:0]",
          "[clip-path:inset(var(--cut)_0_0_round_26px)] *:not-data-[slot=summary-card-picker]:opacity-[calc(1-1.5*var(--fold))]"
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** A status at the start, and what the number is about at the end. */
function SummaryCardHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="summary-card-header"
      className={cn(
        "mb-4 flex min-h-6 items-center justify-between gap-2 text-[13px]/[18px] font-medium",
        className
      )}
      {...props}
    />
  )
}

function SummaryCardStatus({
  className,
  tone = "success",
  children,
  ...props
}: React.ComponentProps<"span"> & {
  tone?: "success" | "warning" | "danger"
}) {
  return (
    <span
      data-slot="summary-card-status"
      className={cn(
        "flex h-6 items-center gap-1.5 rounded-full bg-white ps-2 pe-2.5 font-bold text-[color-mix(in_oklab,var(--primary)_65%,black)]",
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          { success: "bg-green-700", warning: "bg-amber-500", danger: "bg-red-600" }[
            tone
          ]
        )}
      />
      {children}
    </span>
  )
}

function SummaryCardValue({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="summary-card-value"
      className={cn(
        "truncate px-1 text-[44px]/[52px] font-extrabold tabular-nums",
        className
      )}
      {...props}
    />
  )
}

function SummaryCardCaption({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="summary-card-caption"
      className={cn("mb-4 truncate px-1 text-[15px]/5 font-medium", className)}
      {...props}
    />
  )
}

/** The last row, and all that is left of a folded card. Opens a menu of shops. */
function SummaryCardPicker({
  className,
  media,
  value,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  /** A letter, an icon or a picture. */
  media: React.ReactNode
  /** The number once more, which shows when the card is folded. */
  value?: React.ReactNode
}) {
  return (
    <button
      type="button"
      className={cn(
        "relative flex h-12 w-full shrink-0 cursor-pointer items-center gap-3 rounded-[var(--radius-row,18px)] ps-1.5 pe-3 text-start text-base/5 font-semibold outline-hidden",
        // Moves to the middle of the row that is left.
        "translate-y-[calc(0.5rem*var(--fold))]",
        "before:absolute before:inset-0 before:rounded-[var(--radius-row,18px)] before:bg-white/18 before:opacity-[calc(1-var(--fold))] before:transition-[background-color] before:duration-150 hover:before:bg-white/26",
        "focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:rounded-[var(--radius-row,18px)] focus-visible:after:inset-ring-2 focus-visible:after:inset-ring-white",
        className
      )}
      {...props}
      // Last, because a trigger with asChild brings a name of its own.
      data-slot="summary-card-picker"
    >
      <span
        aria-hidden
        className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[color-mix(in_oklab,var(--primary)_65%,black)] [&_img]:size-full [&_img]:object-cover [&_svg]:size-5"
      >
        {media}
      </span>
      <span className="relative min-w-0 flex-1 truncate">{children}</span>
      {value && (
        <span
          aria-hidden
          className="relative text-[15px]/5 tabular-nums opacity-[calc(2*var(--fold)-1)]"
        >
          {value}
        </span>
      )}
      <UnfoldIcon className="relative size-5 shrink-0" />
    </button>
  )
}

/** The pages. A card of rows beside the page, or a bar of tabs above it. */
function SideMenu({
  className,
  children,
  ...props
}: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="side-menu"
      data-surface="card"
      aria-label="Main"
      className={cn(
        "relative z-20 min-w-0 flex-1 bg-card text-card-foreground @min-[60rem]/side-cards:shrink-0 @min-[60rem]/side-cards:grow-0 @min-[60rem]/side-cards:basis-auto @min-[60rem]/side-cards:rounded-[calc(var(--radius-card,24px)+2px)] @min-[60rem]/side-cards:p-2",
        barClasses,
        "@max-[60rem]/side-cards:rounded-s-[calc(var(--radius-card,24px)+2px)] @max-[60rem]/side-cards:ps-2 @max-[60rem]/side-cards:rounded-e-[var(--bar-end,calc(var(--radius-card,24px)+2px))]",
        className
      )}
      {...props}
    >
      <div className="[scrollbar-width:none] @max-[60rem]/side-cards:h-full @max-[60rem]/side-cards:overflow-x-auto @max-[60rem]/side-cards:rounded-full [&::-webkit-scrollbar]:hidden">
        <ul className="group/side-menu relative flex @max-[60rem]/side-cards:h-full @max-[60rem]/side-cards:w-max @max-[60rem]/side-cards:items-center @min-[60rem]/side-cards:flex-col @min-[60rem]/side-cards:gap-0.5">
          <BlobIndicator
            as="li"
            active="[aria-current=page]"
            items="[data-slot=side-menu-item]"
            className="rounded-[var(--radius-row,18px)]"
          />
          <HoverHighlight
            as="li"
            items="[data-slot=side-menu-item]:not([aria-current=page])"
            className="rounded-[var(--radius-row,18px)]"
          />
          {children}
        </ul>
      </div>
    </nav>
  )
}

// Stays under the folded card.
const barClasses =
  "[--bar-top:var(--side-top)] in-[[data-slot=side-cards-layout]:has([data-slot=summary-card])]:[--bar-top:calc(var(--side-top)+4.75rem)] @max-[60rem]/side-cards:sticky @max-[60rem]/side-cards:top-(--bar-top) @max-[60rem]/side-cards:h-13"

function SideMenuItem({
  className,
  asChild = false,
  active = false,
  icon,
  value,
  children,
  ...props
}: React.ComponentProps<"a"> & {
  /** Use the link of your router. */
  asChild?: boolean
  active?: boolean
  icon: React.ReactNode
  /** At the end of the row, such as how many there are. Not in the bar. */
  value?: React.ReactNode
}) {
  // With asChild the text is inside the link that was passed.
  const link = (asChild ? children : <a>{children}</a>) as React.ReactElement<{
    children?: React.ReactNode
  }>

  return (
    <li>
      <Slot.Root
        data-slot="side-menu-item"
        aria-current={active ? "page" : undefined}
        className={cn(
          "group/item relative flex h-12 cursor-pointer items-center gap-3 rounded-[var(--radius-row,18px)] px-3 text-base/5 font-semibold whitespace-nowrap inset-ring-ring outline-hidden transition-colors duration-150 select-none focus-visible:inset-ring-2",
          "@max-[60rem]/side-cards:h-9 @max-[60rem]/side-cards:text-[15px]/5 @max-[60rem]/side-cards:not-aria-[current=page]:not-hover:text-muted-foreground pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1",
          "aria-[current=page]:text-[color:var(--primary-tint-foreground,var(--primary))]",
          "group-not-data-indicator/side-menu:aria-[current=page]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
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
              className="shrink-0 text-muted-foreground transition-colors duration-150 group-hover/item:text-foreground group-aria-[current=page]/item:text-current! @max-[60rem]/side-cards:hidden [&>svg:not([class*='size-'])]:size-5"
            >
              {icon}
            </span>
            <span className="min-w-0 flex-1 truncate">
              {link.props.children}
            </span>
            {value !== undefined && (
              <span className="text-[13px]/[18px] font-medium text-muted-foreground tabular-nums group-aria-[current=page]/item:text-current @max-[60rem]/side-cards:hidden">
                {value}
              </span>
            )}
          </>
        )}
      </Slot.Root>
    </li>
  )
}

/** Whose account this is. Opens something, such as a popover or a sheet. */
function AccountCard({
  className,
  name,
  description,
  media,
  ...props
}: Omit<React.ComponentProps<"button">, "children" | "name"> & {
  name: string
  description?: React.ReactNode
  /** An Avatar. The first letter of the name by default. */
  media?: React.ReactNode
}) {
  return (
    <button
      type="button"
      data-surface="card"
      aria-label={name}
      className={cn(
        "group/account relative z-20 flex shrink-0 cursor-pointer items-center gap-3 bg-card text-start text-card-foreground outline-hidden",
        "@min-[60rem]/side-cards:h-16 @min-[60rem]/side-cards:rounded-[calc(var(--radius-card,24px)+2px)] @min-[60rem]/side-cards:ps-3.5 @min-[60rem]/side-cards:pe-4 @min-[60rem]/side-cards:transition-colors @min-[60rem]/side-cards:duration-150 @min-[60rem]/side-cards:hover:bg-accent @min-[60rem]/side-cards:focus-visible:inset-ring-2 @min-[60rem]/side-cards:focus-visible:inset-ring-ring",
        barClasses,
        "@max-[60rem]/side-cards:rounded-e-[calc(var(--radius-card,24px)+2px)] @max-[60rem]/side-cards:px-2",
        className
      )}
      {...props}
      // Last, because a trigger with asChild brings a name of its own.
      data-slot="account-card"
    >
      <span className="flex rounded-full outline-offset-2 outline-ring @max-[60rem]/side-cards:group-focus-visible/account:outline-2">
        {media ?? (
          <Avatar>
            <AvatarFallback>{name.trim().slice(0, 1)}</AvatarFallback>
          </Avatar>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col @max-[60rem]/side-cards:hidden">
        <span className="truncate text-base/5 font-semibold">{name}</span>
        {description && (
          <span className="truncate text-[13px]/[18px] font-medium text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      <UnfoldIcon className="size-5 shrink-0 text-muted-foreground @max-[60rem]/side-cards:hidden" />
    </button>
  )
}

const UnfoldIcon = ({ className }: { className: string }) => (
  <IconPlaceholder
    hugeicons="UnfoldMoreIcon"
    lucide="ChevronsUpDownIcon"
    tabler="IconSelector"
    phosphor="CaretUpDownIcon"
    remixicon="RiExpandUpDownLine"
    aria-hidden
    className={className}
  />
)

export {
  AccountCard,
  SideCards,
  SideCardsLayout,
  SideCardsMain,
  SideMenu,
  SideMenuItem,
  SummaryCard,
  SummaryCardCaption,
  SummaryCardHeader,
  SummaryCardPicker,
  SummaryCardStatus,
  SummaryCardValue,
}
