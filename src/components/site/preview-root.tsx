"use client"

import * as React from "react"
import { Direction } from "radix-ui"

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
  observer.observe(document.documentElement, { attributeFilter: ["dir"] })
  return () => observer.disconnect()
}

/** Menus and arrow keys follow the direction that the page around it sets. */
export function PreviewRoot({ children }: { children: React.ReactNode }) {
  const isRtl = React.useSyncExternalStore(
    subscribe,
    () => document.documentElement.dir === "rtl",
    () => false
  )
  return (
    <Direction.Provider dir={isRtl ? "rtl" : "ltr"}>
      {children}
    </Direction.Provider>
  )
}
