"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { inputFill, onFieldColors } from "@/registry/carat/ui/input"

const TitleContext = React.createContext<string | undefined>(undefined)

/**
 * Asks before the assistant does something that costs money or cannot be
 * undone. Put an ApprovalResult in its place once people answered.
 */
function Approval({ className, ...props }: React.ComponentProps<"div">) {
  const titleId = React.useId()

  return (
    <TitleContext value={titleId}>
      <div
        data-slot="approval"
        role="group"
        aria-labelledby={titleId}
        className={cn(
          "flex w-full min-w-0 flex-col gap-4 rounded-[var(--radius-card,24px)] p-4 text-foreground",
          inputFill,
          onFieldColors,
          className
        )}
        {...props}
      />
    </TitleContext>
  )
}

/** The question. Say what happens, such as "Send 25 USDT?". */
function ApprovalHeader({
  className,
  icon,
  description,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  icon?: React.ReactNode
  description?: React.ReactNode
}) {
  const titleId = React.useContext(TitleContext)

  return (
    <div
      data-slot="approval-header"
      className={cn("flex min-w-0 items-center gap-3", className)}
      {...props}
    >
      {icon && (
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))] [&_svg]:size-[22px]"
        >
          {icon}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <p id={titleId} className="text-[17px]/5.5 font-bold">
          {children}
        </p>
        {description && (
          <p className="text-[13px]/[18px] font-medium text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  )
}

function ApprovalDetails({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="approval-details"
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    />
  )
}

function ApprovalDetail({
  className,
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div
      data-slot="approval-detail"
      className={cn(
        "flex min-w-0 items-baseline justify-between gap-4 text-[15px]/5",
        className
      )}
      {...props}
    >
      <dt className="shrink-0 font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-end font-bold wrap-anywhere">{children}</dd>
    </div>
  )
}

/** Two buttons of the same width. Name what happens: "Send", not "OK". */
function ApprovalActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="approval-actions"
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-2 *:data-[slot=button]:min-w-0 *:data-[slot=button]:px-3",
        className
      )}
      {...props}
    />
  )
}

/** What people decided, in place of the question. It is read out. */
function ApprovalResult({
  className,
  allowed,
  children,
  ...props
}: React.ComponentProps<"p"> & { allowed: boolean }) {
  return (
    <p
      data-slot="approval-result"
      role="status"
      className={cn(
        "inline-flex w-fit max-w-full min-w-0 items-center gap-2 rounded-2xl py-1.5 ps-2 pe-3.5 text-[13px]/[18px] font-bold [&_svg]:size-4 [&_svg]:shrink-0",
        allowed
          ? "bg-[var(--success-soft,color-mix(in_srgb,var(--primary)_12%,transparent))] text-[color:var(--success,var(--primary))]"
          : "bg-secondary text-secondary-foreground",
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
        />
      ) : (
        <IconPlaceholder
          hugeicons="Cancel01Icon"
          lucide="XIcon"
          tabler="IconX"
          phosphor="XIcon"
          remixicon="RiCloseLine"
          aria-hidden
        />
      )}
      <span className="min-w-0">{children}</span>
    </p>
  )
}

export {
  Approval,
  ApprovalActions,
  ApprovalDetail,
  ApprovalDetails,
  ApprovalHeader,
  ApprovalResult,
}
