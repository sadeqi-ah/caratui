"use client"

import * as React from "react"

import {
  Bell,
  Lock,
  Search,
  Settings,
  Share,
  Swap,
  Wallet,
} from "@/components/example-icons"
import { IconLibraryProvider } from "@/components/icon-placeholder"
import { ColorPicker, IconLibraryPicker } from "@/components/site/theme-pickers"
import { type IconLibraryName } from "@/lib/icon-libraries"
import { useSiteTheme } from "@/lib/theme-color"
import { Button } from "@/registry/carat/ui/button"
import { Checkbox } from "@/registry/carat/ui/checkbox"
import { Switch } from "@/registry/carat/ui/switch"

/** Changes the color of the whole site, to show what one variable does. */
export function ColorCard() {
  const [color, setColor] = React.useState<string | null>(null)
  useSiteTheme(color)

  return (
    <Panel
      title="One color changes everything"
      text="Every fill comes from a variable of the theme, so buttons, links and charts follow. Try it on this page."
    >
      <ColorPicker value={color} onValueChange={setColor} className="-ms-2" />
      <div className="flex flex-wrap items-center gap-3">
        <Button>Send</Button>
        <Button variant="soft">Receive</Button>
        <Switch defaultChecked aria-label="Example switch" />
        <Checkbox defaultChecked aria-label="Example checkbox" />
      </div>
    </Panel>
  )
}

const icons = [Wallet, Swap, Bell, Search, Settings, Lock, Share]

export function IconCard() {
  const [library, setLibrary] = React.useState<IconLibraryName>("hugeicons")

  return (
    <Panel
      title="Your icons, not ours"
      text="Name a library in components.json, and every component arrives with its icons."
    >
      <IconLibraryPicker value={library} onValueChange={setLibrary} />
      <IconLibraryProvider value={library}>
        <div className="flex flex-wrap gap-3 [&_svg]:size-6">
          {icons.map((Icon, index) => (
            <span
              key={index}
              className="flex size-12 items-center justify-center rounded-2xl bg-secondary sm:size-14"
            >
              <Icon />
            </span>
          ))}
        </div>
      </IconLibraryProvider>
    </Panel>
  )
}

function Panel({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: React.ReactNode
}) {
  return (
    <section
      data-surface="card"
      className="flex min-w-0 flex-col justify-between gap-8 rounded-[32px] bg-card p-6 sm:p-10"
    >
      <div className="flex max-w-120 flex-col gap-2">
        <h2 className="text-[26px]/8.5 font-extrabold text-balance">{title}</h2>
        <p className="text-pretty text-muted-foreground">{text}</p>
      </div>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  )
}
