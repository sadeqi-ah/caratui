"use client"

import * as React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { buttonVariants } from "@/registry/carat/ui/button"
import { Spinner } from "@/registry/carat/ui/spinner"

// Below the notch, and below Telegram's own buttons in a fullscreen mini app.
const top =
  "max(1rem, calc(var(--tg-safe-area-inset-top, env(safe-area-inset-top, 0px)) + var(--tg-content-safe-area-inset-top, 0px) + 0.5rem))"

// Sonner's styles are outside of the cascade layers, so what replaces them has
// to be important. The colors come from where the toaster is, not from a theme
// prop.
const toastClasses = [
  "pointer-events-auto inset-x-0 mx-auto flex min-h-13 w-fit! max-w-[min(23rem,calc(100%-2rem))] items-center gap-3 rounded-[var(--radius-card,24px)] px-4 py-2.5 has-data-button:pe-2.5 data-[x-position=left]:ml-0 data-[x-position=right]:mr-0",
  "bg-popover text-popover-foreground [backdrop-filter:var(--glass,none)] shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12)),inset_0_1px_0_var(--glass-edge,transparent),inset_0_0_0_1px_var(--glass-rim,transparent)]!",
  "duration-300! ease-[cubic-bezier(0.25,1,0.5,1)]! data-[removed=true]:duration-200!",
  // Behind the front toast only an edge shows, as wide as the front one. What is
  // in it hides at once, before it wraps to that width, and fades back in.
  "data-[expanded=false]:data-[front=false]:w-(--front-toast-width)! *:duration-200! data-[expanded=false]:data-[front=false]:*:opacity-0 data-[expanded=false]:data-[front=false]:*:duration-0!",
  "focus-visible:outline-2! focus-visible:outline-offset-2! focus-visible:outline-ring!",
].join(" ")

// Toasts are as wide as their text, but Sonner only shares the height of the
// front one with the toasts behind it.
function useFrontToastWidth() {
  const ref = React.useRef<HTMLElement>(null)

  React.useEffect(() => {
    const toaster = ref.current
    if (!toaster) return

    const measure = () => {
      const front = toaster.querySelector<HTMLElement>("[data-front=true]")
      if (front)
        toaster.style.setProperty(
          "--front-toast-width",
          `${front.getBoundingClientRect().width}px`
        )
    }
    const observer = new MutationObserver(measure)
    observer.observe(toaster, {
      attributeFilter: ["data-front", "data-type"],
      characterData: true,
      childList: true,
      subtree: true,
    })
    return () => observer.disconnect()
  }, [])

  return ref
}

/**
 * Stacks up to three toasts, which spread out on hover or touch. Put it once in
 * your layout.
 */
function Toaster({
  position = "top-center",
  visibleToasts = 3,
  gap = 12,
  offset = { top },
  mobileOffset = { top, left: 0, right: 0 },
  icons,
  toastOptions,
  style,
  ...props
}: Omit<ToasterProps, "theme" | "richColors" | "invert">) {
  const ref = useFrontToastWidth()
  const classNames = toastOptions?.classNames

  return (
    <Sonner
      ref={ref}
      position={position}
      visibleToasts={visibleToasts}
      gap={gap}
      offset={offset}
      mobileOffset={mobileOffset}
      icons={{
        success: (
          <IconPlaceholder
            hugeicons="CheckmarkCircle02Icon"
            lucide="CircleCheckIcon"
            tabler="IconCircleCheck"
            phosphor="CheckCircleIcon"
            remixicon="RiCheckboxCircleLine"
            className="size-5 text-[color:var(--success,currentColor)]"
          />
        ),
        error: (
          <IconPlaceholder
            hugeicons="AlertCircleIcon"
            lucide="CircleAlertIcon"
            tabler="IconAlertCircle"
            phosphor="WarningCircleIcon"
            remixicon="RiErrorWarningLine"
            className="size-5 text-[color:var(--danger,var(--destructive))]"
          />
        ),
        warning: (
          <IconPlaceholder
            hugeicons="Alert02Icon"
            lucide="TriangleAlertIcon"
            tabler="IconAlertTriangle"
            phosphor="WarningIcon"
            remixicon="RiAlertLine"
            className="size-5 text-[color:var(--warning,currentColor)]"
          />
        ),
        info: (
          <IconPlaceholder
            hugeicons="InformationCircleIcon"
            lucide="InfoIcon"
            tabler="IconInfoCircle"
            phosphor="InfoIcon"
            remixicon="RiInformationLine"
            className="size-5 text-[color:var(--info,currentColor)]"
          />
        ),
        loading: <Spinner className="size-5 text-muted-foreground" />,
        ...icons,
      }}
      toastOptions={{
        ...toastOptions,
        unstyled: true,
        classNames: {
          ...classNames,
          toast: cn(toastClasses, classNames?.toast),
          icon: cn(
            "relative flex size-5 shrink-0 items-center justify-center",
            classNames?.icon
          ),
          content: cn("flex min-w-0 flex-col gap-0.5", classNames?.content),
          title: cn("text-[15px]/5 font-semibold", classNames?.title),
          description: cn(
            "text-[13px]/4 font-medium text-muted-foreground",
            classNames?.description
          ),
          actionButton: cn(
            buttonVariants({ variant: "soft", size: "sm" }),
            classNames?.actionButton
          ),
          cancelButton: cn(
            buttonVariants({ variant: "secondary", size: "sm" }),
            classNames?.cancelButton
          ),
        },
      }}
      style={
        { "--width": "25rem", fontFamily: "inherit", ...style } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
