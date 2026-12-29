"use client"

import * as React from "react"

import { chartColors, colorVariables } from "@/lib/color-variables"
import { styles } from "@/lib/styles"

const names = [
  ...new Set([
    ...Object.keys(colorVariables("#000000", styles[0])),
    ...Object.keys(chartColors),
  ]),
]

let current: { color: string | null; font: string | null } = {
  color: null,
  font: null,
}

/** Also called for a preview that has just loaded, since it is a page of its own. */
export function applySiteTheme(root: HTMLElement) {
  const variables: Record<string, string> = {
    ...(current.color && colorVariables(current.color, styles[0])),
    ...(current.font && { "--font-text": current.font }),
  }
  for (const name of [...names, "--font-text"])
    if (variables[name]) root.style.setProperty(name, variables[name])
    else root.style.removeProperty(name)
}

function setSiteTheme(next: typeof current) {
  current = next
  applySiteTheme(document.documentElement)
  for (const frame of document.querySelectorAll<HTMLIFrameElement>(
    "iframe[data-preview]"
  )) {
    const root = frame.contentDocument?.documentElement
    if (root) applySiteTheme(root)
  }
}

/**
 * Changes the whole site for as long as the page is open. The other pages keep
 * the look of Carat. Null is what the theme has: a color as #RRGGBB, and a font
 * as a CSS family.
 */
export function useSiteTheme(color: string | null, font: string | null = null) {
  React.useEffect(() => {
    setSiteTheme({ color, font })
    return () => setSiteTheme({ color: null, font: null })
  }, [color, font])
}
