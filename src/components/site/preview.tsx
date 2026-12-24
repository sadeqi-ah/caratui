"use client"

import * as React from "react"

import { Moon } from "@/components/example-icons"
import { ExampleCard } from "@/components/site/example-card"
import { PreviewFrame } from "@/components/site/preview-frame"
import { ScaledFrame } from "@/components/site/scaled-frame"
import { useDarkTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/carat/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

function DarkButton({
  dark,
  onChange,
}: {
  dark: boolean
  onChange: (dark: boolean) => void
}) {
  return (
    <Button
      size="icon-sm"
      variant={dark ? "soft" : "ghost"}
      aria-label="Dark example"
      aria-pressed={dark}
      onClick={() => onChange(!dark)}
    >
      <Moon />
    </Button>
  )
}

/** The first example of a component, on a page of its own. */
export function Preview({
  name,
  title,
  code,
  height = 320,
  onPage = false,
}: {
  name: string
  title: string
  code: string
  height?: number
  onPage?: boolean
}) {
  const [isSiteDark] = useDarkTheme()
  const [picked, setPicked] = React.useState<boolean | null>(null)
  const [phone, setPhone] = React.useState(false)
  const [rtl, setRtl] = React.useState(false)
  const dark = picked ?? isSiteDark
  // The color around it shows where the page of the example ends.
  const framed = onPage || phone

  return (
    <ExampleCard
      title={title}
      code={code}
      tools={
        <>
          <Button
            size="sm"
            variant={phone ? "soft" : "ghost"}
            aria-pressed={phone}
            onClick={() => setPhone(!phone)}
            className="max-sm:hidden"
          >
            Phone
          </Button>
          <Button
            size="sm"
            variant={rtl ? "soft" : "ghost"}
            aria-pressed={rtl}
            onClick={() => setRtl(!rtl)}
          >
            Right to left
          </Button>
          <DarkButton dark={dark} onChange={setPicked} />
        </>
      }
    >
      <div
        className={cn(
          dark ? "dark" : "light",
          framed ? "bg-primary-tint p-3" : "bg-card"
        )}
      >
        <PreviewFrame
          name={name}
          title={`${title}, an example`}
          dark={dark}
          rtl={rtl}
          style={{ height, maxWidth: phone ? 374 : undefined }}
          className={cn("mx-auto w-full", framed && "rounded-2xl")}
        />
      </div>
    </ExampleCard>
  )
}

const widths = { phone: 374, tablet: 768, computer: 1280 }
type Width = keyof typeof widths

const smallScreen = "(max-width: 639px)"
function subscribeToScreen(update: () => void) {
  const query = window.matchMedia(smallScreen)
  query.addEventListener("change", update)
  return () => query.removeEventListener("change", update)
}

/** A whole page at the size of a phone, a tablet or a computer. */
export function BlockPreview({
  name,
  title,
  code,
}: {
  name: string
  title: string
  code: string
}) {
  const [isSiteDark] = useDarkTheme()
  const [picked, setPicked] = React.useState<boolean | null>(null)
  const [chosen, setChosen] = React.useState<Width | null>(null)
  const isSmall = React.useSyncExternalStore(
    subscribeToScreen,
    () => window.matchMedia(smallScreen).matches,
    () => false
  )
  const dark = picked ?? isSiteDark
  const width = chosen ?? (isSmall ? "phone" : "computer")

  return (
    <ExampleCard
      title={title}
      code={code}
      tools={
        <>
          <Tabs
            value={width}
            onValueChange={(next) => setChosen(next as Width)}
            className="me-1 max-sm:hidden"
          >
            <TabsList aria-label="Size of the example">
              <TabsTrigger value="phone">Phone</TabsTrigger>
              <TabsTrigger value="tablet">Tablet</TabsTrigger>
              <TabsTrigger value="computer">Computer</TabsTrigger>
            </TabsList>
          </Tabs>
          <DarkButton dark={dark} onChange={setPicked} />
        </>
      }
    >
      <div
        className={cn(
          dark ? "dark" : "light",
          "bg-primary-tint p-3 sm:p-8"
        )}
      >
        <ScaledFrame
          name={name}
          title={`${title}, an example`}
          dark={dark}
          width={widths[width]}
          height={760}
          className="rounded-3xl"
        />
      </div>
    </ExampleCard>
  )
}
