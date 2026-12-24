"use client"

import * as React from "react"

type Color = [red: number, green: number, blue: number]

// Colors of the theme that a chosen color has to work with.
const surfaces = {
  light: { card: "#FFFFFF", page: "#F3F4F5", ink: "#2C333E" },
  dark: { card: "#1C1C1E", page: "#000000", ink: "#F6F7F8" },
}

/** Reads `7a5af0`, `#7A5AF0` and `#75f`. Gives nothing for anything else. */
export function parseColor(text: string) {
  const digits = text.trim().replace(/^#/, "")
  if (!/^([\da-f]{3}|[\da-f]{6})$/i.test(digits)) return null
  const long = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits
  return `#${long.toUpperCase()}`
}

/** From #RRGGBB to amounts of light, from 0 to 1. */
const toLinear = (hex: string) =>
  [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }) as Color

const luminance = ([red, green, blue]: Color) =>
  0.2126 * red + 0.7152 * green + 0.0722 * blue

function contrast(one: Color, other: Color) {
  const [low, high] = [luminance(one), luminance(other)].sort((a, b) => a - b)
  return (high + 0.05) / (low + 0.05)
}

const toOklab = ([red, green, blue]: Color) => {
  const l = Math.cbrt(
    0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue
  )
  const m = Math.cbrt(
    0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue
  )
  const s = Math.cbrt(
    0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue
  )
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

const fromOklab = ([lightness, a, b]: number[]) => {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((value) => Math.min(1, Math.max(0, value))) as Color
}

/** The same as `color-mix(in oklab, color percent%, other)`. */
function mix(color: Color, percent: number, other: Color) {
  const [one, two] = [toOklab(color), toOklab(other)]
  return fromOklab(
    one.map(
      (value, index) => (value * percent + two[index] * (100 - percent)) / 100
    )
  )
}

/**
 * How much of a color text can have and still be easy to read, in light and in
 * dark. Most colors keep 62%. Very light and very dark ones keep less.
 */
function textShare(hex: string) {
  const color = toLinear(hex)
  const isReadable = (percent: number) =>
    Object.values(surfaces).every(({ card, page, ink }) => {
      const text = mix(color, percent, toLinear(ink))
      return [
        toLinear(card),
        toLinear(page),
        // The soft button, also under the pointer.
        mix(color, 22, toLinear(card)),
      ].every((surface) => contrast(text, surface) >= 4.5)
    })
  let percent = 62
  while (percent > 0 && !isReadable(percent)) percent -= 2
  return percent
}

/** White where it is as easy to read as on the blue of Carat. */
const textOn = (hex: string) =>
  contrast(toLinear(hex), [1, 1, 1]) >= 3 ? "#FFFFFF" : surfaces.light.ink

/** The mode in which a button of this color is lost on the card behind it. */
export function hiddenIn(hex: string) {
  const color = toLinear(hex)
  return (["light", "dark"] as const).find(
    (mode) => contrast(color, toLinear(surfaces[mode].card)) < 1.3
  )
}

// The colors of the charts after the main one, as in the theme.
const chartColors = {
  "--chart-2": "#6C4FE0",
  "--chart-3": "#E0609A",
  "--chart-4": "#C9780A",
  "--chart-5": "#12A07C",
}

/** The color of a chart that looks like this one becomes the blue of Carat. */
function chartVariables(hex: string) {
  const color = toOklab(toLinear(hex))
  const [nearest] = Object.entries(chartColors)
    .map(([name, other]) => {
      const parts = toOklab(toLinear(other))
      return {
        name,
        distance: Math.hypot(...color.map((part, i) => part - parts[i])),
      }
    })
    .sort((a, b) => a.distance - b.distance)
  return nearest.distance < 0.13 ? { [nearest.name]: "#1D95E7" } : {}
}

/** The variables that follow from one color. The same ones do light and dark. */
export function colorVariables(hex: string): Record<string, string> {
  const text = `color-mix(in oklab, var(--primary) ${textShare(hex)}%, var(--foreground))`
  return {
    "--primary": hex,
    "--primary-foreground": textOn(hex),
    "--primary-hover": "color-mix(in oklab, var(--primary) 88%, black)",
    "--primary-soft": "color-mix(in oklab, var(--primary) 13%, var(--card))",
    "--primary-soft-hover":
      "color-mix(in oklab, var(--primary) 22%, var(--card))",
    "--primary-soft-foreground": text,
    "--primary-tint-foreground": text,
    "--link": text,
    "--ring": text,
    ...chartVariables(hex),
  }
}

const names = [
  ...new Set([
    ...Object.keys(colorVariables("#000000")),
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
    ...(current.color && colorVariables(current.color)),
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
