"use client"

import * as React from "react"

import { basePath } from "@/lib/base-path"
import { whenNear } from "@/lib/still"
import type { IconLibraryName } from "@/lib/icon-libraries"
import { applySiteTheme } from "@/lib/theme-color"
import { cn } from "@/lib/utils"

/** After the styles of the page itself, so it wins. */
function wearLook(page: Document, look: string) {
  let sheet = page.getElementById("look")
  if (!sheet) {
    sheet = page.createElement("style")
    sheet.id = "look"
    page.head.append(sheet)
  }
  if (sheet.textContent !== look) sheet.textContent = look
}

/**
 * An example on a page of its own. That way it answers to its own width, and
 * its windows and toasts stay inside it.
 */
export function PreviewFrame({
  name,
  title,
  dark,
  rtl = false,
  decorative = false,
  running = false,
  look,
  icons,
  onReady,
  onShown,
  className,
  ...props
}: Omit<React.ComponentProps<"iframe">, "ref" | "src" | "name"> & {
  name: string
  title: string
  dark: boolean
  rtl?: boolean
  /**
   * Only to look at: it cannot be pressed, and screen readers skip it. It shows
   * the page as it was built and runs none of its code, so it costs little.
   */
  decorative?: boolean
  /** Runs its code even if it is decorative, for a window that opens itself. */
  running?: boolean
  /** A theme of its own as CSS, in place of the one of the site. */
  look?: string
  /** The icons it shows. */
  icons?: IconLibraryName
  /** Once the page is there, in its theme. */
  onReady?: () => void
  /** Once a decorative one can be seen. */
  onShown?: () => void
}) {
  const ref = React.useRef<HTMLIFrameElement>(null)
  const isStill = decorative && !running
  const [still, setStill] = React.useState<string>()
  const [isReady, setReady] = React.useState(false)

  const update = React.useCallback(() => {
    const page = ref.current?.contentDocument
    // Until it loads there is an empty page in its place.
    if (!page || page.URL === "about:blank") return
    // Nothing has arrived yet. This runs again once it has.
    const root = page.documentElement as HTMLElement | null
    if (!root) return
    root.classList.toggle("dark", dark)
    root.dir = rtl ? "rtl" : "ltr"
    if (look) wearLook(page, look)
    else applySiteTheme(root)
    if (icons) root.dataset.icons = icons
    if (page.readyState === "complete") setReady(true)
  }, [dark, rtl, look, icons])
  React.useEffect(update, [update])
  React.useEffect(() => {
    if (isStill && ref.current) return whenNear(ref.current, name, setStill)
  }, [isStill, name])

  const shown = React.useEffectEvent(() => onShown?.())
  React.useEffect(() => {
    if (isReady) shown()
  }, [isReady])

  return (
    <iframe
      ref={ref}
      data-preview
      {...(isStill ? { srcDoc: still } : { src: `${basePath}/preview/${name}` })}
      title={title}
      onLoad={() => {
        update()
        onReady?.()
      }}
      {...(decorative && {
        inert: true,
        "aria-hidden": true,
        tabIndex: -1,
        scrolling: "no",
      })}
      className={cn(
        "block border-0",
        decorative &&
          "pointer-events-none transition-opacity duration-500 motion-reduce:transition-none",
        look && "transition-opacity duration-300 motion-reduce:transition-none",
        // It only gets the theme of the site here, and would flash.
        (decorative || look) && !isReady && "opacity-0",
        className
      )}
      {...props}
    />
  )
}
