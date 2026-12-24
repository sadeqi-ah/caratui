"use client"

import * as React from "react"

/** The variables that follow from one color, in light and in dark. */
const colorVariables = (color: string) => ({
  "--primary": color,
  "--primary-hover": `color-mix(in oklab, ${color} 88%, black)`,
  "--primary-soft": `color-mix(in oklab, ${color} 13%, var(--card))`,
  "--primary-soft-hover": `color-mix(in oklab, ${color} 22%, var(--card))`,
  "--primary-soft-foreground": `color-mix(in oklab, ${color} 62%, var(--foreground))`,
  "--primary-tint-foreground": `color-mix(in oklab, ${color} 62%, var(--foreground))`,
  "--link": `color-mix(in oklab, ${color} 62%, var(--foreground))`,
  "--ring": `color-mix(in oklab, ${color} 62%, var(--foreground))`,
})

const names = Object.keys(colorVariables(""))

let current: string | null = null
const listeners = new Set<() => void>()

/** Also called for a preview that has just loaded, since it is a page of its own. */
export function applyThemeColor(root: HTMLElement) {
  if (current)
    for (const [name, value] of Object.entries(colorVariables(current)))
      root.style.setProperty(name, value)
  else for (const name of names) root.style.removeProperty(name)
}

/** The color of the whole site, or null for the one of the theme. */
export function useThemeColor() {
  const color = React.useSyncExternalStore(
    (update) => {
      listeners.add(update)
      return () => listeners.delete(update)
    },
    () => current,
    () => null
  )
  const setColor = (next: string | null) => {
    current = next
    applyThemeColor(document.documentElement)
    for (const frame of document.querySelectorAll<HTMLIFrameElement>(
      "iframe[data-preview]"
    )) {
      const root = frame.contentDocument?.documentElement
      if (root) applyThemeColor(root)
    }
    for (const update of listeners) update()
  }
  return [color, setColor] as const
}
