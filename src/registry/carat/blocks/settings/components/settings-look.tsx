"use client"

import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import type { Theme } from "@/registry/carat/blocks/settings/components/settings-sample"
import { RadioGroup } from "@/registry/carat/ui/radio-group"

export const themeNames: Record<Theme, string> = {
  light: "Light",
  dark: "Dark",
  device: "Device",
}

/** The themes as small pictures. */
export function SettingsLook({
  theme,
  onThemeChange,
}: {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <RadioGroup
        aria-label="Theme"
        orientation="horizontal"
        value={theme}
        onValueChange={(theme) => onThemeChange(theme as Theme)}
        className="grid grid-cols-3 gap-3"
      >
        {(Object.keys(themeNames) as Theme[]).map((name) => (
          <RadioGroupPrimitive.Item
            key={name}
            value={name}
            className="group/theme flex min-w-0 cursor-pointer flex-col items-center gap-2 text-[15px]/5 font-bold outline-hidden data-[state=checked]:text-[color:var(--link,var(--primary))]"
          >
            <span className="relative flex h-24 w-full overflow-hidden rounded-[var(--radius-row,18px)] outline-offset-2 outline-ring group-focus-visible/theme:outline-2 after:absolute after:inset-0 after:rounded-[var(--radius-row,18px)] after:inset-ring after:inset-ring-border after:transition-shadow after:duration-150 group-data-[state=checked]/theme:after:inset-ring-2 group-data-[state=checked]/theme:after:inset-ring-ring">
              {name !== "dark" && <ThemePicture />}
              {name !== "light" && <ThemePicture isDark />}
            </span>
            {themeNames[name]}
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroup>
      <p className="px-1 text-[13px]/[18px] font-medium text-muted-foreground">
        Device follows the theme of your phone or computer.
      </p>
    </div>
  )
}

/** Always in its own colors, whatever the page has. */
function ThemePicture({ isDark = false }: { isDark?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-2 p-3",
        isDark ? "bg-black" : "bg-neutral-100"
      )}
    >
      <span
        className={cn(
          "h-2 w-1/2 rounded-full",
          isDark ? "bg-neutral-700" : "bg-neutral-300"
        )}
      />
      <span
        className={cn(
          "flex-1 rounded-lg",
          isDark ? "bg-neutral-800" : "bg-white"
        )}
      />
      <span className="h-2.5 w-2/5 rounded-full bg-primary" />
    </span>
  )
}
