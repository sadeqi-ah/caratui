"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"

/**
 * Where a page is. On phones only the way back to the page above it is left.
 */
function Breadcrumb({
  className,
  children,
  ...props
}: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="breadcrumb"
      aria-label="Breadcrumb"
      className={cn("min-w-0 text-[15px]/5 font-medium", className)}
      {...props}
    >
      <ol className="flex min-w-0 items-center gap-1.5">{children}</ol>
    </nav>
  )
}

/** Adds the arrow to the next one by itself. */
function BreadcrumbItem({
  className,
  children,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn(
        "group/breadcrumb-item flex min-w-0 shrink-0 items-center gap-1.5 last:shrink max-sm:not-only:hidden max-sm:not-only:nth-last-2:flex",
        className
      )}
      {...props}
    >
      <IconPlaceholder
        hugeicons="ArrowLeft01Icon"
        lucide="ChevronLeftIcon"
        tabler="IconChevronLeft"
        phosphor="CaretLeftIcon"
        remixicon="RiArrowLeftSLine"
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground group-only/breadcrumb-item:hidden sm:hidden rtl:-scale-x-100"
      />
      {children}
      <IconPlaceholder
        hugeicons="ArrowRight01Icon"
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground group-last/breadcrumb-item:hidden max-sm:hidden rtl:-scale-x-100"
      />
    </li>
  )
}

function BreadcrumbLink({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "relative truncate rounded-md text-muted-foreground outline-offset-2 outline-ring transition-colors duration-150 hover:text-foreground focus-visible:outline-2",
        className
      )}
      {...props}
    />
  )
}

/** The page people are on. It goes last. */
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("truncate text-foreground", className)}
      {...props}
    />
  )
}

/** Puts the pages in the middle in a menu. Its children are menu items. */
function BreadcrumbMenu({
  label = "More pages",
  container,
  children,
}: {
  label?: string
  /** Where the menu renders. The end of the body by default. */
  container?: React.ComponentProps<typeof DropdownMenuContent>["container"]
  children: React.ReactNode
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className="relative flex h-6 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary text-secondary-foreground outline-offset-2 outline-ring transition-colors duration-150 hover:bg-[var(--secondary-hover,color-mix(in_oklab,var(--secondary)_94%,var(--foreground)))] focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5"
      >
        <IconPlaceholder
          hugeicons="MoreHorizontalIcon"
          lucide="EllipsisIcon"
          tabler="IconDots"
          phosphor="DotsThreeIcon"
          remixicon="RiMoreLine"
          aria-hidden
          className="size-4"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent container={container}>{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}

export {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbMenu,
  BreadcrumbPage,
}
