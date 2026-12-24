"use client"

import * as React from "react"

const key = "theme"
const changed = "carat-theme"

const isDark = () => document.documentElement.classList.contains("dark")

function subscribe(update: () => void) {
  window.addEventListener(changed, update)
  return () => window.removeEventListener(changed, update)
}

/** If the site is dark, and what changes it. */
export function useDarkTheme() {
  const dark = React.useSyncExternalStore(subscribe, isDark, () => false)
  const setDark = (next: boolean) => {
    document.documentElement.classList.toggle("dark", next)
    try {
      localStorage.setItem(key, next ? "dark" : "light")
    } catch {
      // A private window may refuse. The theme then lasts until it closes.
    }
    window.dispatchEvent(new Event(changed))
  }
  return [dark, setDark] as const
}
