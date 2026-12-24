import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import { ScrollFade } from "@/registry/carat/ui/scroll-fade"

/**
 * The name of a page. By default a bar that stays at the top, with the title in
 * the middle. The large one is part of the page and scrolls away with it.
 */
function PageHeader({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<"header"> & { size?: "default" | "lg" }) {
  return (
    <header
      data-slot="page-header"
      data-size={size}
      className={cn(
        "group/page-header grid w-full min-w-0 items-center gap-x-3 bg-background px-4 text-foreground",
        "pt-[calc(var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px))+var(--tg-content-safe-area-inset-top,0px))]",
        size === "default"
          ? // The sides are equally wide, so the title is in the middle of the page.
            "sticky top-0 z-30 auto-rows-[3.5rem] grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)]"
          : "auto-rows-[minmax(3.5rem,auto)] grid-cols-[minmax(0,1fr)_auto]",
        className
      )}
      {...props}
    >
      {children}
      {size === "default" && <ScrollFade />}
    </header>
  )
}

/** The side where reading starts, for a back button or whose account it is. */
function PageHeaderStart({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="page-header-start"
      className={cn(
        "col-start-1 row-start-1 flex min-w-0 items-center gap-2 justify-self-start",
        // On wide screens a large title has room next to it, so it moves up.
        "group-data-[size=lg]/page-header:md:hidden",
        className
      )}
      {...props}
    />
  )
}

/** Holds the title and the description. */
function PageHeaderContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="page-header-content"
      className={cn(
        "flex min-w-0 flex-col",
        "group-data-[size=default]/page-header:col-start-2 group-data-[size=default]/page-header:row-start-1 group-data-[size=default]/page-header:text-center",
        "group-data-[size=lg]/page-header:col-start-1 group-data-[size=lg]/page-header:gap-1 group-data-[size=lg]/page-header:py-2",
        "max-md:[[data-slot=page-header-start]~&]:group-data-[size=lg]/page-header:col-span-2 max-md:[[data-slot=page-header-start]~&]:group-data-[size=lg]/page-header:row-start-2",
        className
      )}
      {...props}
    />
  )
}

function PageHeaderTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      data-slot="page-header-title"
      className={cn(
        "group-data-[size=default]/page-header:truncate group-data-[size=default]/page-header:text-[17px]/5 group-data-[size=default]/page-header:font-bold",
        "group-data-[size=lg]/page-header:text-3xl/9 group-data-[size=lg]/page-header:font-extrabold group-data-[size=lg]/page-header:text-balance",
        className
      )}
      {...props}
    />
  )
}

function PageHeaderDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="page-header-description"
      className={cn(
        "text-muted-foreground group-data-[size=default]/page-header:truncate group-data-[size=default]/page-header:text-xs/4 group-data-[size=default]/page-header:font-semibold",
        "group-data-[size=lg]/page-header:text-base/5 group-data-[size=lg]/page-header:font-medium",
        className
      )}
      {...props}
    />
  )
}

function PageHeaderActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="page-header-actions"
      className={cn(
        "row-start-1 flex items-center gap-2 justify-self-end group-data-[size=default]/page-header:col-start-3 group-data-[size=lg]/page-header:col-start-2",
        className
      )}
      {...props}
    />
  )
}

/**
 * Telegram has a back button of its own in the title bar. Use that one in a
 * mini app, and leave this out.
 */
function PageHeaderBack(
  { className, ...props }: Omit<React.ComponentProps<typeof Button>, "children">
) {
  return (
    <Button
      type="button"
      data-slot="page-header-back"
      size="icon-sm"
      variant="ghost"
      aria-label="Back"
      className={cn("-ms-1.5", className)}
      {...props}
    >
      <IconPlaceholder
        hugeicons="ArrowLeft01Icon"
        lucide="ChevronLeftIcon"
        tabler="IconChevronLeft"
        phosphor="CaretLeftIcon"
        remixicon="RiArrowLeftSLine"
        aria-hidden
        className="rtl:-scale-x-100"
      />
    </Button>
  )
}

export {
  PageHeader,
  PageHeaderActions,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderStart,
  PageHeaderTitle,
}
