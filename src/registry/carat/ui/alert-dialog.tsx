"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/carat/ui/button"
import {
  overlayClasses,
  useReturnFocus,
  windowClasses,
  windowFooterClasses,
  windowTitleClasses,
} from "@/registry/carat/ui/dialog"

function AlertDialog(
  props: React.ComponentProps<typeof AlertDialogPrimitive.Root>
) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger(
  props: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>
) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  )
}

function AlertDialogPortal(
  props: React.ComponentProps<typeof AlertDialogPrimitive.Portal>
) {
  return (
    <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
  )
}

// Always centered, on phones too: it asks a question and is not dragged away.
function AlertDialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      className={cn(
        overlayClasses,
        "items-center justify-center p-4",
        "[--window-ease:cubic-bezier(0.2,0.9,0.42,1)] [--window-from:0_-1rem] [--window-opacity:0] [--window-time:350ms] [--window-to:0_1rem]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  container,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  /** Where to render. The end of the body by default. */
  container?: React.ComponentProps<
    typeof AlertDialogPrimitive.Portal
  >["container"]
}) {
  const returnFocus = useReturnFocus({ onOpenAutoFocus, onCloseAutoFocus })

  return (
    <AlertDialogPortal container={container}>
      <AlertDialogOverlay>
        <AlertDialogPrimitive.Content
          data-slot="alert-dialog-content"
          className={cn(
            windowClasses,
            "max-w-80 gap-6 rounded-[var(--radius-card,24px)] px-4 pt-6 pb-4 shadow-[0_8px_32px_rgb(0_0_0/0.08)]",
            className
          )}
          {...returnFocus}
          {...props}
        />
      </AlertDialogOverlay>
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "relative flex min-h-0 flex-col items-center gap-2 overflow-y-auto overscroll-contain text-center *:shrink-0",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(windowTitleClasses, className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn(
        "max-w-full text-[15px]/5 font-medium text-balance text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(windowFooterClasses, className)}
      {...props}
    />
  )
}

type AnswerProps = Pick<React.ComponentProps<typeof Button>, "variant" | "size">

function AlertDialogAction({
  variant,
  size,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & AnswerProps) {
  return (
    <Button asChild variant={variant} size={size}>
      <AlertDialogPrimitive.Action data-slot="alert-dialog-action" {...props} />
    </Button>
  )
}

/** Gets the focus when the alert opens, so every alert needs one. */
function AlertDialogCancel({
  variant = "secondary",
  size,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & AnswerProps) {
  return (
    <Button asChild variant={variant} size={size}>
      <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" {...props} />
    </Button>
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
