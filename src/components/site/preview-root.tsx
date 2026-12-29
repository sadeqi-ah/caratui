"use client"

import * as React from "react"
import { Direction } from "radix-ui"

import { IconLibraryProvider } from "@/components/icon-placeholder"
import type { IconLibraryName } from "@/lib/icon-libraries"

// A window that is open from the start takes the focus, and would pull it out of
// the page around the frame. So nothing gets it before someone uses the example.
if (typeof window !== "undefined" && window.parent !== window) {
  const { focus } = HTMLElement.prototype
  HTMLElement.prototype.focus = () => {}
  const allow = () => {
    HTMLElement.prototype.focus = focus
  }
  for (const type of ["pointerdown", "keydown"]) {
    window.addEventListener(type, allow, { capture: true, once: true })
  }
}

function subscribe(update: () => void) {
  const observer = new MutationObserver(update)
  observer.observe(document.documentElement, {
    attributeFilter: ["dir", "data-icons"],
  })
  return () => observer.disconnect()
}

/** Follows the direction and the icons that the page around it sets. */
export function PreviewRoot({ children }: { children: React.ReactNode }) {
  const isRtl = React.useSyncExternalStore(
    subscribe,
    () => document.documentElement.dir === "rtl",
    () => false
  )
  const icons = React.useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.icons as IconLibraryName | undefined,
    () => undefined
  )
  return (
    <Direction.Provider dir={isRtl ? "rtl" : "ltr"}>
      <IconLibraryProvider value={icons ?? "hugeicons"}>
        {children}
      </IconLibraryProvider>
    </Direction.Provider>
  )
}
