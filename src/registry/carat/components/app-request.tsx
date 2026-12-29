"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { AppIcon } from "@/registry/carat/components/app-icon"
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/carat/ui/avatar"
import {
  DialogDescription,
  DialogTitle,
} from "@/registry/carat/ui/dialog"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import { Spinner } from "@/registry/carat/ui/spinner"
import { IconPlaceholder } from "@/components/icon-placeholder"

/**
 * Puts the focus on the title of a request, when it opens and when its step
 * changes. On a button, pressing Enter once too often would sign something.
 * Pass what it returns to the DialogContent.
 */
function useRequestFocus(step: string) {
  const ref = React.useRef<HTMLDivElement>(null)
  const focus = () =>
    ref.current
      ?.querySelector<HTMLElement>("[data-slot=dialog-title]")
      ?.focus()

  React.useEffect(() => {
    // While it opens the focus is still outside, and has to be remembered first.
    const active = document.activeElement
    if (active === document.body || ref.current?.contains(active)) focus()
  }, [step])

  return {
    ref,
    onOpenAutoFocus: (event: Event) => {
      event.preventDefault()
      focus()
    },
  }
}

const cardClasses = "rounded-[var(--radius-card,24px)] bg-card text-card-foreground"

/**
 * An app that wants to connect, on top of the dialog. Show the site your wallet
 * was really asked by, not one the app says it is. A fake one copies the name
 * and the picture, and only the site gives it away.
 */
function RequestApp({
  className,
  name,
  icon,
  site,
  dangerous = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  name: string
  icon?: string
  site: string
  /** For a site that is reported, or that copies a known one. */
  dangerous?: boolean
  /** The title of the dialog, such as "Connect to Example Swap". */
  children: React.ReactNode
}) {
  return (
    <div
      data-slot="request-app"
      className={cn(
        "flex w-full flex-col items-center gap-3 py-3 text-center",
        className
      )}
      {...props}
    >
      <AppIcon size="lg" name={name} src={icon} />
      <DialogTitle tabIndex={-1} className="outline-hidden">
        {children}
      </DialogTitle>
      <DialogDescription
        className={cn(
          "flex items-center gap-1.5 rounded-xl py-1 ps-2.5 pe-3 text-[13px]/4 font-medium",
          dangerous
            ? "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]"
            : "bg-card text-card-foreground"
        )}
      >
        {dangerous ? (
          <IconPlaceholder
            hugeicons="Alert02Icon"
            lucide="TriangleAlertIcon"
            tabler="IconAlertTriangle"
            phosphor="WarningIcon"
            remixicon="RiAlertLine"
            aria-hidden
            className="size-4 shrink-0"
          />
        ) : (
          <IconPlaceholder
            hugeicons="SquareLock02Icon"
            lucide="LockIcon"
            tabler="IconLock"
            phosphor="LockIcon"
            remixicon="RiLockLine"
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
        )}
        <bdi dir="ltr" translate="no" className="min-w-0 wrap-anywhere">
          {site}
        </bdi>
      </DialogDescription>
    </div>
  )
}

/** Who asks, in one line. For every request after the first. */
function RequestFrom({
  className,
  name,
  icon,
  site,
  dangerous = false,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  name: string
  icon?: string
  site: string
  dangerous?: boolean
}) {
  return (
    <div
      data-slot="request-from"
      className={cn("flex w-full min-w-0 items-center gap-3 px-1", className)}
      {...props}
    >
      <AppIcon name={name} src={icon} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span dir="auto" className="truncate text-left rtl:text-right text-base/5 font-semibold">
          {name}
        </span>
        <span
          dir="ltr"
          translate="no"
          className={cn(
            "text-[13px]/4 font-medium wrap-anywhere rtl:text-right",
            dangerous
              ? "text-[color:var(--danger,var(--destructive))]"
              : "text-muted-foreground"
          )}
        >
          {site}
        </span>
      </div>
    </div>
  )
}

/** What an app can do once it is connected, and what it cannot. */
function RequestPermissions({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="request-permissions"
      className={cn("flex w-full flex-col py-2", cardClasses, className)}
      {...props}
    />
  )
}

function RequestPermission({
  className,
  allowed = true,
  children,
  ...props
}: React.ComponentProps<"li"> & { allowed?: boolean }) {
  return (
    <li
      data-slot="request-permission"
      className={cn(
        "flex gap-3 px-4 py-2 text-[15px]/5 font-medium",
        className
      )}
      {...props}
    >
      {allowed ? (
        <IconPlaceholder
          hugeicons="Tick02Icon"
          lucide="CheckIcon"
          tabler="IconCheck"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
          aria-hidden
          className="size-5 shrink-0 text-[color:var(--success,currentColor)]"
        />
      ) : (
        <IconPlaceholder
          hugeicons="Cancel01Icon"
          lucide="XIcon"
          tabler="IconX"
          phosphor="XIcon"
          remixicon="RiCloseLine"
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground"
        />
      )}
      <span className="min-w-0">{children}</span>
    </li>
  )
}

/** What leaves the wallet and what comes in. What leaves goes first. */
function RequestChanges({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="request-changes"
      className={cn("flex w-full flex-col py-1", cardClasses, className)}
      {...props}
    />
  )
}

/**
 * One token. Take the amounts from a test run of the transaction, never from
 * what the app says about it.
 */
function RequestChange({
  className,
  label,
  token,
  icon,
  amount,
  value,
  incoming = false,
  loading = false,
  ...props
}: Omit<React.ComponentProps<"li">, "children" | "value"> & {
  /** Such as "You pay" or "You get at least". */
  label?: React.ReactNode
  token?: string
  icon?: string
  /** With its sign and symbol, such as "−125.5 GRAM". */
  amount?: React.ReactNode
  /** In a currency people know. */
  value?: React.ReactNode
  incoming?: boolean
  loading?: boolean
}) {
  return (
    <li
      data-slot="request-change"
      className={cn(
        "flex min-h-16 min-w-0 items-center gap-3 px-4 py-3",
        className
      )}
      {...props}
    >
      {loading ? (
        <Skeleton className="size-9 rounded-full" />
      ) : (
        <Avatar aria-hidden>
          {icon && <AvatarImage src={icon} alt="" />}
          <AvatarFallback>{token?.[0]}</AvatarFallback>
        </Avatar>
      )}
      <span className="flex min-w-10 shrink grow basis-20 flex-col gap-0.5">
        <span className="text-[13px]/4 font-medium text-muted-foreground">
          {loading ? <Skeleton variant="text" className="w-14" /> : label}
        </span>
        <span dir="auto" className="truncate text-left rtl:text-right text-base/5 font-semibold">
          {loading ? <Skeleton variant="text" className="w-20" /> : token}
        </span>
      </span>
      <span className="flex min-w-0 shrink-999 flex-col items-end gap-0.5 text-end tabular-nums">
        <span
          className={cn(
            "text-base/5 font-semibold wrap-anywhere",
            incoming && "text-[color:var(--success,currentColor)]"
          )}
        >
          {loading ? (
            <Skeleton variant="text" className="w-24" />
          ) : (
            <bdi dir="ltr">{amount}</bdi>
          )}
        </span>
        <span className="text-[13px]/4 font-medium text-muted-foreground">
          {loading ? (
            <Skeleton variant="text" className="w-12" />
          ) : (
            <bdi dir="ltr">{value}</bdi>
          )}
        </span>
      </span>
    </li>
  )
}

/** The exact text that gets signed, with its line breaks. */
function RequestMessage({
  className,
  label = "Message",
  children,
  ...props
}: React.ComponentProps<"div"> & { label?: React.ReactNode }) {
  return (
    <div
      data-slot="request-message"
      className={cn("flex w-full flex-col gap-1 p-4", cardClasses, className)}
      {...props}
    >
      <span className="text-[13px]/4 font-medium text-muted-foreground">
        {label}
      </span>
      <p
        dir="auto"
        className="text-[15px]/5 font-medium wrap-anywhere whitespace-pre-wrap"
      >
        {children}
      </p>
    </div>
  )
}

/**
 * How a request goes: a picture, a title and a line of text in the middle of a
 * dialog. Start with an AppIcon or a RequestStatusIcon.
 */
function RequestStatus({
  className,
  media,
  title,
  loading = false,
  loadingLabel = "Waiting",
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  media: React.ReactNode
  title: React.ReactNode
  loading?: boolean
  loadingLabel?: string
}) {
  return (
    <div
      data-slot="request-status"
      className={cn(
        "flex w-full flex-col items-center gap-2 pt-4 pb-2 text-center text-balance",
        className
      )}
      {...props}
    >
      <div className="pb-1">{media}</div>
      <DialogTitle tabIndex={-1} className="outline-hidden">
        {title}
      </DialogTitle>
      <DialogDescription className="text-[15px]/5 font-medium">
        {children}
      </DialogDescription>
      {loading && (
        <Spinner
          aria-label={loadingLabel}
          className="mt-2 mb-2 size-6 text-muted-foreground"
        />
      )}
    </div>
  )
}

function RequestStatusIcon({
  className,
  variant = "default",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  variant?: "default" | "success" | "warning"
}) {
  return (
    <div
      data-slot="request-status-icon"
      aria-hidden
      className={cn(
        "flex size-16 items-center justify-center rounded-full [&_svg]:size-8",
        {
          default: "bg-secondary text-muted-foreground",
          success:
            "bg-[var(--success-soft,var(--secondary))] text-[color:var(--success,var(--foreground))]",
          warning:
            "bg-[var(--warning-soft,var(--secondary))] text-[color:var(--warning,var(--foreground))]",
        }[variant],
        className
      )}
      {...props}
    >
      {variant === "success" ? (
        <IconPlaceholder
          hugeicons="Tick02Icon"
          lucide="CheckIcon"
          tabler="IconCheck"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        />
      ) : variant === "warning" ? (
        <IconPlaceholder
          hugeicons="Alert02Icon"
          lucide="TriangleAlertIcon"
          tabler="IconAlertTriangle"
          phosphor="WarningIcon"
          remixicon="RiAlertLine"
        />
      ) : (
        <IconPlaceholder
          hugeicons="Cancel01Icon"
          lucide="XIcon"
          tabler="IconX"
          phosphor="XIcon"
          remixicon="RiCloseLine"
        />
      )}
    </div>
  )
}

export {
  RequestApp,
  RequestChange,
  RequestChanges,
  RequestFrom,
  RequestMessage,
  RequestPermission,
  RequestPermissions,
  RequestStatus,
  RequestStatusIcon,
  useRequestFocus,
}
