import { iconPackages, themeColors, themeFonts } from "@/docs/setup"
import { colorVariables, parseColor } from "@/lib/color-variables"
import type { IconLibraryName } from "@/lib/icon-libraries"
import { styles, type Style } from "@/lib/styles"

// Used by the Create page and by functions/init.ts, so both always agree. Keep
// React out of it.

export const cornerNames = {
  tighter: "Tighter",
  style: "As style",
  rounder: "Rounder",
}
export type Corners = keyof typeof cornerNames
type Font = (typeof themeFonts)[number]

export type Preset = {
  style: Style
  /** As #RRGGBB. Null is the color of the style. */
  color: string | null
  font: Font
  icons: IconLibraryName
  corners: Corners
}

const defaultFonts: Record<string, string> = {
  pearl: "nunito-sans",
  sapphire: "inter",
  opal: "inter",
}

/** The font that a style comes with. */
export const fontOf = (style: Style) =>
  themeFonts.find(({ id }) => id === defaultFonts[style.name]) ?? themeFonts[0]

/** From the end of a link. What it does not know becomes what the style has. */
export function parsePreset(query: URLSearchParams): Preset {
  const style =
    styles.find(({ name }) => name === query.get("style")) ?? styles[0]
  const icons = query.get("icons") ?? ""
  const corners = query.get("corners") ?? ""
  return {
    style,
    color: parseColor(query.get("color") ?? ""),
    font:
      themeFonts.find(({ id }) => id === query.get("font")) ?? fontOf(style),
    icons: Object.hasOwn(iconPackages, icons)
      ? (icons as IconLibraryName)
      : "hugeicons",
    corners: Object.hasOwn(cornerNames, corners)
      ? (corners as Corners)
      : "style",
  }
}

/** The end of a link, with a question mark. Leaves out what the style has. */
export function toQuery({ style, color, font, icons, corners }: Preset) {
  const query = new URLSearchParams()
  if (style !== styles[0]) query.set("style", style.name)
  if (color) query.set("color", color.slice(1).toLowerCase())
  if (font !== fontOf(style)) query.set("font", font.id)
  if (icons !== "hugeicons") query.set("icons", icons)
  if (corners !== "style") query.set("corners", corners)
  return query.size ? `?${query}` : ""
}

// Rows follow the cards by themselves.
function cornerVariables(
  style: Style,
  corners: Corners
): Record<string, string> {
  const card = parseInt(style.cssVars.light["radius-card"])
  if (corners === "style") return {}
  const [outer, inner] =
    corners === "tighter"
      ? [Math.round(card * 0.6), Math.round(card * 0.5)]
      : [card + 8, 9999]
  return {
    "radius-card": `${outer}px`,
    "radius-control": `${inner}px`,
    "radius-field": `${inner}px`,
  }
}

/** All variables of the theme, by their names without the dashes. */
export function presetVariables({ style, color, corners }: Preset) {
  const own = Object.fromEntries(
    Object.entries(color ? colorVariables(color, style) : {}).map(
      ([name, value]) => [name.slice(2), value]
    )
  )
  return {
    light: {
      ...style.cssVars.light,
      ...cornerVariables(style, corners),
      ...own,
    },
    dark: { ...style.cssVars.dark, ...own },
  }
}

/** The theme as CSS, for a page that already has the one of the site. */
export function presetCss(preset: Preset) {
  const { light, dark } = presetVariables(preset)
  const lines = (variables: Record<string, string>) =>
    Object.entries(variables)
      .map(([name, value]) => `--${name}:${value};`)
      .join("")
  return `:root,.light{${lines(light)}--font-text:${preset.font.family};}.dark{${lines(dark)}}`
}

/**
 * The CLI only makes utilities, such as `outline-ring`, of values that look like
 * a color to it. A `color-mix()` does not, so all of them are named here.
 */
const colorUtilities = (variables: Record<string, string>) =>
  Object.fromEntries(
    Object.keys(variables)
      .filter((name) => !/^(radius|glass)/.test(name))
      .map((name) => [`color-${name}`, `var(--${name})`])
  )

/**
 * What `shadcn init --preset` and `shadcn apply` get: a project that has this
 * look and knows the registry. The address is where the site is served.
 */
export function presetItem(preset: Preset, address: string) {
  const { style, font, icons } = preset
  const variables = presetVariables(preset)
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `carat-${style.name}`,
    type: "registry:base",
    extends: "none",
    config: {
      style: "new-york",
      iconLibrary: icons,
      registries: { "@carat": `${address}/r/{name}.json` },
    },
    dependencies: iconPackages[icons].split(" "),
    registryDependencies: [
      `${address}/r/button.json`,
      ...(font.item ? [`${address}/r/${font.item}.json`] : []),
    ],
    cssVars: { theme: colorUtilities(variables.light), ...variables },
    css: style.css,
  }
}

const pick = <T>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)]

/** Another look, never the same one twice in a row. */
export function shufflePreset(current: Preset): Preset {
  const style = pick(styles.filter((style) => style !== current.style))
  return {
    style,
    color: pick(themeColors.filter(({ value }) => value !== current.color))
      .value,
    // The other fonts are for Persian and for apps that have their own.
    font: pick(themeFonts.slice(0, 2)),
    icons: pick(Object.keys(iconPackages) as IconLibraryName[]),
    corners: pick(Object.keys(cornerNames) as Corners[]),
  }
}
