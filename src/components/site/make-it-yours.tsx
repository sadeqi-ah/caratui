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
import { iconLibraries, type IconLibraryName } from "@/lib/icon-libraries"
import { useThemeColor } from "@/lib/theme-color"
import { Button } from "@/registry/carat/ui/button"
import { Checkbox } from "@/registry/carat/ui/checkbox"
import { Switch } from "@/registry/carat/ui/switch"

const colors = [
  { name: "Blue", value: null, show: "#1D95E7" },
  { name: "Green", value: "#1B8553", show: "#1B8553" },
  { name: "Purple", value: "#7A5AF0", show: "#7A5AF0" },
  { name: "Orange", value: "#CC5320", show: "#CC5320" },
  { name: "Gray", value: "#5F6875", show: "#5F6875" },
]

/** Changes the color of the whole site, to show what one variable does. */
export function ColorCard() {
  const [color, setColor] = useThemeColor()

  // The other pages keep the color of Carat.
  const resetRef = React.useRef(setColor)
  React.useEffect(() => {
    const reset = resetRef.current
    return () => reset(null)
  }, [])

  return (
    <Panel
      title="One color changes everything"
      text="Every fill comes from a variable of the theme, so buttons, links and charts follow. Try it on this page."
    >
      <div role="group" aria-label="Color" className="-ms-2 flex">
        {colors.map(({ name, value, show }) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-pressed={color === value}
            onClick={() => setColor(value)}
            className="flex size-13 cursor-pointer items-center justify-center rounded-full outline-ring transition-colors duration-200 focus-visible:outline-2 aria-pressed:bg-primary-tint"
          >
            <span
              className="size-9 rounded-full"
              style={{ backgroundColor: show }}
            />
          </button>
        ))}
      </div>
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
      <div
        role="group"
        aria-label="Icon library"
        className="flex flex-wrap gap-1"
      >
        {Object.entries(iconLibraries).map(([name, title]) => (
          <Button
            key={name}
            size="sm"
            variant={name === library ? "soft" : "ghost"}
            aria-pressed={name === library}
            onClick={() => setLibrary(name as IconLibraryName)}
          >
            {title}
          </Button>
        ))}
      </div>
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
