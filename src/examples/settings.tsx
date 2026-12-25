"use client"

import * as React from "react"

import { Settings } from "@/registry/carat/blocks/settings/components/settings"
import type { Theme } from "@/registry/carat/blocks/settings/components/settings-sample"

export default function SettingsExample() {
  const [theme, setTheme] = React.useState<Theme>("device")

  return (
    <Settings
      className="min-h-dvh"
      theme={theme}
      onThemeChange={(theme) => {
        setTheme(theme)
        const isDark =
          theme === "device"
            ? window.matchMedia("(prefers-color-scheme: dark)").matches
            : theme === "dark"
        document.documentElement.classList.toggle("dark", isDark)
      }}
    />
  )
}
