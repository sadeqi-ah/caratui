"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"

// The window sits inside the overlay. The dimming is a layer of its own, so it
// can fade without the window, on the same curve and time. The overlay itself
// only waits for both to finish before it goes. It also keeps the page's colors
// under new names, since the window replaces them.
const overlayClasses = [
  "fixed inset-0 z-50 flex flex-col overflow-clip data-[state=closed]:animate-[window-wait_var(--window-time)]",
  "before:absolute before:inset-0 before:bg-[var(--overlay,rgb(0_0_0/0.5))]",
  "data-[state=open]:before:animate-[window-fade-in_var(--window-time)_var(--window-ease)] data-[state=closed]:before:animate-[window-fade-out_var(--window-time)_var(--window-ease)_forwards]",
  "[--window-accent:var(--accent)] [--window-card:var(--card)] [--window-field-page:var(--field-page,var(--muted))] [--window-field:var(--field,var(--muted))]",
]

// A window is a page of its own. In the dark its cards and fields are one step
// lighter than on the page, which sets them apart without outlines.
const windowClasses = [
  "relative flex min-h-0 w-full flex-col overflow-clip bg-[var(--surface,var(--background))] text-foreground outline-hidden",
  "[--accent:var(--surface-accent,var(--window-accent))] [--card:var(--surface-card,var(--window-card))] [--field-page:var(--surface-card,var(--window-field-page))] [--field:var(--surface-accent,var(--window-field))]",
  "motion-safe:data-[state=closed]:animate-[window-out_var(--window-time)_var(--window-ease)_forwards] motion-safe:data-[state=open]:animate-[window-in_var(--window-time)_var(--window-ease)]",
  "motion-reduce:data-[state=closed]:animate-[window-fade-out_var(--window-time)_ease-out_forwards] motion-reduce:data-[state=open]:animate-[window-fade-in_var(--window-time)_ease-out]",
]

const windowTitleClasses = "max-w-full text-[17px]/5 font-bold text-balance"

// Buttons share the row equally. Their data-slot changes inside DialogClose, so
// they are matched by tag.
const windowFooterClasses =
  "flex shrink-0 items-center gap-2 [&>:is(button,a)]:w-full [&>:is(button,a)]:min-w-0 [&>:is(button,a)]:shrink"

// The window is drawn inside the overlay, which only modal dialogs have.
function Dialog(
  props: Omit<React.ComponentProps<typeof DialogPrimitive.Root>, "modal">
) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(
  props: React.ComponentProps<typeof DialogPrimitive.Trigger>
) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(
  props: React.ComponentProps<typeof DialogPrimitive.Portal>
) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

// Places its content: a sheet at the bottom of a phone, centered from 640px up.
function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        overlayClasses,
        "justify-end pt-12 sm:items-center sm:justify-center sm:p-4",
        "[--window-ease:cubic-bezier(0.3,0.8,0.2,1)] [--window-from:0_100%] [--window-opacity:1] [--window-time:500ms] [--window-to:0_100%]",
        "sm:[--window-ease:cubic-bezier(0.2,0.9,0.42,1)] sm:[--window-from:0_-1rem] sm:[--window-opacity:0] sm:[--window-time:350ms] sm:[--window-to:0_1rem]",
        className
      )}
      {...props}
    />
  )
}

type AutoFocusProps = Pick<
  React.ComponentProps<typeof DialogPrimitive.Content>,
  "onOpenAutoFocus" | "onCloseAutoFocus"
>

/**
 * Gives the focus back to what had it before the window opened. Without this
 * only a trigger gets it back, and a window opened from code, such as from a
 * row in a list, would leave the keyboard at the top of the page.
 */
function useReturnFocus({
  onOpenAutoFocus,
  onCloseAutoFocus,
}: AutoFocusProps): AutoFocusProps {
  const openerRef = React.useRef<Element | null>(null)

  return {
    onOpenAutoFocus: (event) => {
      openerRef.current = document.activeElement
      onOpenAutoFocus?.(event)
    },
    onCloseAutoFocus: (event) => {
      onCloseAutoFocus?.(event)
      const opener = openerRef.current
      if (
        event.defaultPrevented ||
        !(opener instanceof HTMLElement) ||
        !opener.isConnected ||
        opener === document.body
      )
        return
      event.preventDefault()
      opener.focus()
    },
  }
}

type DialogContentProps = React.ComponentProps<
  typeof DialogPrimitive.Content
> & {
  showCloseButton?: boolean
  /** Shows the handle on phones and lets people drag the sheet down to close. */
  showGrabber?: boolean
  closeLabel?: string
  /** Of the layer behind the window, which also gives it its place. */
  overlayClassName?: string
  /** Where to render. The end of the body by default. */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  showGrabber = true,
  closeLabel = "Close",
  overlayClassName,
  container,
  onInteractOutside,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...props
}: DialogContentProps) {
  const returnFocus = useReturnFocus({ onOpenAutoFocus, onCloseAutoFocus })

  return (
    <DialogPortal container={container}>
      <DialogOverlay className={overlayClassName}>
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(
            windowClasses,
            // Follows the finger, then returns to its place when let go.
            "transition-[translate] duration-500 ease-[cubic-bezier(0.3,0.8,0.2,1)] motion-reduce:transition-none",
            "rounded-t-[var(--radius-card,24px)] pb-[max(calc(var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px))_-_1rem),0px)]",
            "sm:max-w-[416px] sm:rounded-[var(--radius-card,24px)] sm:pb-0 sm:shadow-[0_8px_32px_rgb(0_0_0/0.08)]",
            className
          )}
          // Pressing a toast is not leaving the dialog.
          onInteractOutside={(event) => {
            const target = event.target as Element
            if (target.closest("[data-sonner-toaster]")) event.preventDefault()
            onInteractOutside?.(event)
          }}
          {...returnFocus}
          {...props}
        >
          {children}
          {showGrabber && <DialogGrabber />}
          {showCloseButton && (
            <DialogPrimitive.Close asChild>
              <Button
                size="icon-sm"
                variant="secondary"
                aria-label={closeLabel}
                className="absolute end-4 top-4"
              >
                <IconPlaceholder
                  hugeicons="Cancel01Icon"
                  lucide="XIcon"
                  tabler="IconX"
                  phosphor="XIcon"
                  remixicon="RiCloseLine"
                  aria-hidden
                />
              </Button>
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogOverlay>
    </DialogPortal>
  )
}

const dragArea = "[data-slot=dialog-header],[data-slot=dialog-grabber]"
const pressable =
  "a,button,input,select,textarea,label,[role=button],[contenteditable]"

// The handle of the sheet. The header can be dragged too, but not the body,
// which scrolls. It is hidden from 640px up, and that also turns dragging off.
function DialogGrabber() {
  const grabberRef = React.useRef<HTMLSpanElement>(null)
  const closeRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    const grabber = grabberRef.current
    const sheet = grabber?.parentElement
    if (!grabber || !sheet) return

    let pointer: number | null = null
    let startY = 0
    let offset = 0
    let lastY = 0
    let lastTime = 0
    let speed = 0 // px per ms, downward

    const settle = () => {
      sheet.style.transition = ""
      sheet.style.translate = ""
    }

    const down = (event: PointerEvent) => {
      const target = event.target as Element
      if (
        pointer !== null ||
        !event.isPrimary ||
        event.button !== 0 ||
        sheet.dataset.state !== "open" ||
        grabber.offsetParent === null ||
        !target.closest(dragArea) ||
        target.closest(pressable)
      )
        return

      // Take over from where the sheet is, even while it is still moving.
      const moved =
        sheet.getBoundingClientRect().bottom -
        sheet.parentElement!.getBoundingClientRect().bottom
      sheet.style.transition = "none"
      sheet.getAnimations().forEach((animation) => animation.cancel())

      pointer = event.pointerId
      offset = Math.max(0, moved)
      startY = event.clientY - offset
      lastY = event.clientY
      lastTime = event.timeStamp
      speed = 0
      sheet.style.translate = `0 ${offset}px`
      sheet.setPointerCapture(pointer)
    }

    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      const time = event.timeStamp - lastTime
      if (time > 0) speed = (event.clientY - lastY) / time
      lastY = event.clientY
      lastTime = event.timeStamp
      offset = Math.max(0, event.clientY - startY)
      sheet.style.translate = `0 ${offset}px`
    }

    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      pointer = null
      const flicked = speed > 0.5 && event.timeStamp - lastTime < 100
      const far = offset > sheet.offsetHeight / 4
      if (offset === 0 || !(flicked || far)) return settle()

      closeRef.current?.click()
      // The app may keep the dialog open.
      requestAnimationFrame(() => {
        if (sheet.dataset.state === "open") settle()
      })
    }

    const cancel = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      pointer = null
      settle()
    }

    // Opened again before it was gone: forget the drag.
    const start = (event: AnimationEvent) => {
      if (event.target === sheet && sheet.dataset.state === "open") settle()
    }

    sheet.addEventListener("pointerdown", down)
    sheet.addEventListener("pointermove", move)
    sheet.addEventListener("pointerup", up)
    sheet.addEventListener("pointercancel", cancel)
    sheet.addEventListener("animationstart", start)
    return () => {
      sheet.removeEventListener("pointerdown", down)
      sheet.removeEventListener("pointermove", move)
      sheet.removeEventListener("pointerup", up)
      sheet.removeEventListener("pointercancel", cancel)
      sheet.removeEventListener("animationstart", start)
    }
  }, [])

  return (
    <span
      ref={grabberRef}
      data-slot="dialog-grabber"
      aria-hidden
      className="absolute inset-x-0 top-0 flex h-4 touch-none justify-center pt-1.5 sm:hidden"
    >
      <span className="h-1 w-9 rounded-full bg-input/50" />
      <DialogPrimitive.Close ref={closeRef} hidden tabIndex={-1} />
    </span>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "relative flex min-h-16 shrink-0 flex-col items-center justify-center px-14 py-3 text-center max-sm:touch-none max-sm:select-none",
        className
      )}
      {...props}
    />
  )
}

/** Goes inside DialogHeader, for a dialog with more than one step. */
function DialogBack({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children" | "asChild">) {
  return (
    <Button
      type="button"
      data-slot="dialog-back"
      size="icon-sm"
      variant="secondary"
      aria-label="Back"
      className={cn("absolute start-4 top-4", className)}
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

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(windowTitleClasses, className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "max-w-full text-xs/4 font-semibold text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

// Scrolls between the header and the footer when the content is long. Parts
// must not shrink, or a list would be cut off instead.
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "relative flex min-h-0 grow flex-col gap-4 overflow-y-auto overscroll-contain px-4 *:shrink-0 [&:not(:has(+[data-slot=dialog-footer]))]:pb-4",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(windowFooterClasses, "p-4", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBack,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  overlayClasses,
  useReturnFocus,
  windowClasses,
  windowFooterClasses,
  windowTitleClasses,
}
