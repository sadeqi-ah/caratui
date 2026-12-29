"use client"

import * as React from "react"

import { Bell, Search, Share, Wallet } from "@/components/example-icons"
import {
  IconLibraryProvider,
  IconPlaceholder,
} from "@/components/icon-placeholder"
import { CodeText } from "@/components/site/code-block"
import { ManagerTabs, useShadcn } from "@/components/site/install-command"
import { PreviewFrame } from "@/components/site/preview-frame"
import { ColorPicker } from "@/components/site/theme-pickers"
import { ThemeTokens, toStyle } from "@/components/site/theme-tokens"
import { themeFonts } from "@/docs/setup"
import { basePath } from "@/lib/base-path"
import { hiddenIn, parseColor } from "@/lib/color-variables"
import { iconLibraries, type IconLibraryName } from "@/lib/icon-libraries"
import {
  cornerNames,
  fontOf,
  parsePreset,
  presetCss,
  presetVariables,
  shufflePreset,
  toQuery,
  type Corners,
  type Preset,
} from "@/lib/preset"
import { siteUrl } from "@/lib/site"
import { styles, type Style } from "@/lib/styles"
import { useDarkTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/carat/ui/button"
import { CopyButton } from "@/registry/carat/ui/copy-button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import { Field, FieldDescription, FieldError } from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/carat/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

const changed = "carat-preset"

function subscribe(update: () => void) {
  window.addEventListener(changed, update)
  window.addEventListener("popstate", update)
  return () => {
    window.removeEventListener(changed, update)
    window.removeEventListener("popstate", update)
  }
}

/** The look is in the address, so a link to the page always shows the same. */
function usePreset() {
  const query = React.useSyncExternalStore(
    subscribe,
    () => location.search,
    () => ""
  )
  const preset = React.useMemo(
    () => parsePreset(new URLSearchParams(query)),
    [query]
  )
  const setPreset = (next: Preset) => {
    history.replaceState(null, "", location.pathname + toQuery(next))
    window.dispatchEvent(new Event(changed))
  }
  return [preset, setPreset] as const
}

const views = {
  wallet: "Wallet",
  messenger: "Messenger",
  dashboard: "Dashboard",
  components: "Components",
}
type View = keyof typeof views

const parts = {
  style: "Style",
  color: "Color",
  font: "Font",
  icons: "Icons",
  corners: "Corners",
}
type Part = keyof typeof parts

/** Pick a look on one side, and see it on real pages on the other. */
export function Creator() {
  const [preset, setPreset] = usePreset()
  const [part, setPart] = React.useState<Part>("style")
  const own = useOwnColor(preset.style)
  const change = (next: Partial<Preset>) => setPreset({ ...preset, ...next })

  return (
    <>
      <div className="mx-auto flex h-[calc(100dvh-3.5rem)] min-h-150 w-full flex-col-reverse sm:h-[calc(100dvh-4rem)] lg:min-h-190 lg:max-w-7xl lg:flex-row lg:gap-6 lg:px-6 lg:pt-2 lg:pb-6">
        <section
          aria-label="Your look"
          data-surface="card"
          style={{ "--style-primary": own } as React.CSSProperties}
          className="relative z-1 -mt-7 flex shrink-0 flex-col gap-4 rounded-t-[28px] bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] lg:mt-0 lg:w-89 lg:gap-6 lg:overflow-y-auto lg:rounded-[32px] lg:p-5"
        >
          {/* A phone has room for one part at a time. */}
          <Tabs
            value={part}
            onValueChange={(next) => setPart(next as Part)}
            className="lg:hidden"
          >
            <TabsList aria-label="What to change" className="w-full">
              {Object.entries(parts).map(([name, title]) => (
                <TabsTrigger key={name} value={name} className="px-2">
                  {title}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="grid grid-cols-1 items-center max-lg:min-h-29 lg:gap-6">
            <Choice name="style" shown={part}>
              <div
                role="group"
                aria-label="Style"
                className="grid grid-cols-3 gap-3"
              >
                {styles.map((style) => (
                  <StyleButton
                    key={style.name}
                    style={style}
                    pressed={style === preset.style}
                    onClick={() =>
                      change({
                        style,
                        // The font goes along, unless it was picked.
                        font:
                          preset.font === fontOf(preset.style)
                            ? fontOf(style)
                            : preset.font,
                      })
                    }
                  />
                ))}
              </div>
            </Choice>
            <Choice name="color" shown={part}>
              <ColorPicker
                value={preset.color}
                onValueChange={(color) => change({ color })}
                className="w-full justify-between"
              />
              <ColorField
                preset={preset}
                onColorChange={(color) => change({ color })}
              />
            </Choice>
            <Choice name="font" shown={part}>
              <Select
                value={preset.font.id}
                onValueChange={(id) =>
                  change({
                    font:
                      themeFonts.find((font) => font.id === id) ?? preset.font,
                  })
                }
              >
                <SelectTrigger aria-label="Font">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {themeFonts.map((font) => (
                    <SelectItem key={font.id} value={font.id}>
                      <span style={{ fontFamily: font.family }}>
                        {font.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Choice>
            <Choice name="icons" shown={part}>
              <Select
                value={preset.icons}
                onValueChange={(icons) =>
                  change({ icons: icons as IconLibraryName })
                }
              >
                <SelectTrigger aria-label="Icons">
                  <SelectValue />
                  <IconLibraryProvider value={preset.icons}>
                    <span
                      aria-hidden
                      className="ms-auto flex gap-2 [&_svg]:size-5"
                    >
                      <Wallet />
                      <Search />
                      <Bell />
                    </span>
                  </IconLibraryProvider>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(iconLibraries).map(([name, title]) => (
                    <SelectItem key={name} value={name}>
                      {title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Choice>
            <Choice name="corners" shown={part}>
              <Tabs
                value={preset.corners}
                onValueChange={(corners) =>
                  change({ corners: corners as Corners })
                }
              >
                <TabsList aria-label="Corners" className="w-full">
                  {Object.entries(cornerNames).map(([name, title]) => (
                    <TabsTrigger key={name} value={name}>
                      {title}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </Choice>
          </div>
          <div className="flex gap-2 lg:mt-auto lg:flex-col">
            <CodeWindow preset={preset} />
            <div className="flex gap-2 max-lg:-order-1">
              <Button
                variant="secondary"
                aria-label="Shuffle"
                onClick={() => setPreset(shufflePreset(preset))}
                className="flex-1 max-lg:size-14 max-lg:px-0"
              >
                <Sparkles />
                <span className="max-lg:hidden">Shuffle</span>
              </Button>
              <CopyLink preset={preset} />
            </div>
          </div>
        </section>
        <Preview preset={preset} />
      </div>
      <ThemeTokens preset={preset} />
    </>
  )
}

function Choice({
  name,
  shown,
  children,
}: {
  name: Part
  shown: Part
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2.5 max-lg:col-start-1 max-lg:row-start-1",
        "max-lg:transition-[opacity,visibility,translate] max-lg:duration-200 motion-reduce:transition-none",
        name !== shown &&
          "max-lg:invisible max-lg:translate-y-1.5 max-lg:opacity-0"
      )}
    >
      <h2 className="text-base/5 font-bold max-lg:sr-only">{parts[name]}</h2>
      {children}
    </div>
  )
}

/** A card with a button, in the colors and corners of the style. */
function StyleButton({
  style,
  pressed,
  onClick,
}: {
  style: Style
  pressed: boolean
  onClick: () => void
}) {
  const [dark] = useDarkTheme()
  const { light } = style.cssVars

  return (
    <button
      type="button"
      aria-pressed={pressed}
      title={style.description}
      onClick={onClick}
      className="group/style flex cursor-pointer flex-col items-center gap-2 text-[15px]/5 font-bold text-muted-foreground outline-hidden transition-colors duration-200 hover:text-foreground aria-pressed:text-foreground"
    >
      <span
        aria-hidden
        className="flex w-full rounded-[18px] ring-3 ring-transparent transition-[box-shadow] duration-200 group-focus-visible/style:ring-ring group-aria-pressed/style:ring-primary"
      >
        <span
          style={toStyle({ ...light, ...(dark && style.cssVars.dark) })}
          className="flex h-21 w-full rounded-[18px] bg-background p-2.5"
        >
          <span className="flex flex-1 flex-col gap-1.5 rounded-[calc(var(--radius-card)/2)] bg-card p-2">
            <span className="h-1.5 w-3/5 rounded-full bg-foreground" />
            <span className="h-1.5 w-2/5 rounded-full bg-muted-foreground" />
            <span className="mt-auto h-3.5 w-3/4 rounded-[calc(var(--radius-control)/3)] bg-primary" />
          </span>
        </span>
      </span>
      {style.title}
    </button>
  )
}

/** Some styles have a lighter one in the dark. */
function useOwnColor({ cssVars }: Style) {
  const [dark] = useDarkTheme()
  return cssVars[dark ? "dark" : "light"].primary
}

function ColorField({
  preset: { style, color },
  onColorChange,
}: {
  preset: Preset
  onColorChange: (color: string | null) => void
}) {
  const own = useOwnColor(style)
  const shown = color ?? own
  // What is typed, which may not be a color yet.
  const [draft, setDraft] = React.useState<string | null>(null)
  // A color that is still being typed is not a mistake yet.
  const [isLeft, setIsLeft] = React.useState(false)
  const isWrong = isLeft && draft !== null && !parseColor(draft)
  const hidden = hiddenIn(shown, style)

  return (
    <Field>
      <div className="relative">
        <span
          aria-hidden
          style={{ backgroundColor: shown }}
          className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 rounded-full"
        />
        <Input
          aria-label="Your own color"
          aria-invalid={isWrong}
          aria-describedby={isWrong || hidden ? "color-note" : undefined}
          value={draft ?? shown}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={9}
          dir="ltr"
          onChange={(event) => {
            setDraft(event.target.value)
            const next = parseColor(event.target.value)
            if (next) onColorChange(next === own ? null : next)
          }}
          onFocus={() => setIsLeft(false)}
          onBlur={() => {
            setIsLeft(true)
            if (draft && parseColor(draft)) setDraft(null)
          }}
          className="ps-12"
        />
      </div>
      {isWrong ? (
        <FieldError id="color-note">Write it like #7A5AF0.</FieldError>
      ) : hidden ? (
        <FieldDescription id="color-note">
          Buttons of this color are hard to see on {hidden} cards.
        </FieldDescription>
      ) : null}
    </Field>
  )
}

function CopyLink({ preset }: { preset: Preset }) {
  const link = `${useAddress()}/create${toQuery(preset)}`
  return (
    <CopyButton
      value={link}
      variant="secondary"
      aria-label="Copy link"
      copiedLabel="Copied"
      className="flex-1 max-lg:size-14 max-lg:px-0 max-lg:[&_span>span]:text-[0px]"
    >
      <Share />
      <span className="max-lg:hidden">Copy link</span>
    </CopyButton>
  )
}

/** Where this page is right now, since the answer to `/init` is beside it. */
const useAddress = () =>
  React.useSyncExternalStore(
    () => () => {},
    () => location.origin + basePath,
    () => siteUrl
  )

function CodeWindow({ preset }: { preset: Preset }) {
  const [project, setProject] = React.useState("new")
  const own = useAddress()
  // A copy of the site on a host without functions points to one that has them.
  const address = process.env.NEXT_PUBLIC_INIT_URL || own
  const link = `"${address}/init${toQuery(preset)}"`
  const command = `${useShadcn()} ${project === "new" ? "init --preset" : "apply"} ${link}`

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="lg" className="max-lg:flex-1 lg:w-full">
          Get code
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-140">
        <DialogHeader>
          <DialogTitle>Get code</DialogTitle>
          <DialogDescription>
            One command brings the style, the color, the font, the icons and the
            @carat registry.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="gap-3">
          <Tabs value={project} onValueChange={setProject}>
            <TabsList aria-label="Your project" className="w-full">
              <TabsTrigger value="new">New project</TabsTrigger>
              <TabsTrigger value="mine">My project</TabsTrigger>
            </TabsList>
          </Tabs>
          <ManagerTabs />
          <div
            data-surface="card"
            className="overflow-hidden rounded-[20px] bg-card"
          >
            <CodeText
              label="Command"
              className="rounded-[20px] p-5 [overflow-wrap:anywhere] whitespace-pre-wrap"
            >
              {command}
            </CodeText>
          </div>
          <p className="text-[15px]/5 font-medium text-pretty text-muted-foreground">
            {project === "new"
              ? "Then add what you need: shadcn add @carat/messenger"
              : "For a project with a components.json file. It replaces the colors and the icons you have."}
          </p>
        </DialogBody>
        <DialogFooter>
          <CopyButton value={command} size="lg" />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Preview({ preset }: { preset: Preset }) {
  const [view, setView] = React.useState<View>("wallet")
  const [siteDark] = useDarkTheme()
  const [ownDark, setOwnDark] = React.useState<boolean | null>(null)
  const dark = ownDark ?? siteDark
  const look = React.useMemo(
    // The frames scroll like the screen of a phone, without a bar beside them.
    () => `${presetCss(preset)}html{scrollbar-width:none;}`,
    [preset]
  )
  const { light, dark: night } = presetVariables(preset)
  const frame = { look, icons: preset.icons, dark }

  return (
    <section
      aria-label="Preview"
      className="flex min-h-0 min-w-0 flex-1 flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-4 max-lg:hidden">
        <Tabs value={view} onValueChange={(next) => setView(next as View)}>
          <TabsList aria-label="Page">
            {Object.entries(views).map(([name, title]) => (
              <TabsTrigger key={name} value={name}>
                {title}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Tabs
          value={dark ? "dark" : "light"}
          onValueChange={(next) => setOwnDark(next === "dark")}
        >
          <TabsList aria-label="Theme of the preview">
            <TabsTrigger value="light">Light</TabsTrigger>
            <TabsTrigger value="dark">Dark</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div
        style={{ backgroundColor: (dark ? night : light).background }}
        className="@container/canvas flex min-h-0 flex-1 justify-center gap-8 overflow-hidden pb-7 transition-colors duration-300 lg:rounded-[32px] lg:pb-0"
      >
        {view === "wallet" ? (
          <>
            <PreviewFrame
              key="wallet"
              name="wallet-home"
              title="A wallet in this look"
              {...frame}
              className="h-full w-full max-w-100 @3xl/canvas:py-6"
            />
            <PreviewFrame
              key="kit"
              name="create-kit"
              title="Components in this look"
              {...frame}
              className="hidden h-full w-full max-w-100 py-6 @3xl/canvas:block"
            />
          </>
        ) : (
          <PreviewFrame
            key={view}
            name={view === "components" ? "create-components" : view}
            title={`${views[view]} in this look`}
            {...frame}
            className="size-full"
          />
        )}
      </div>
    </section>
  )
}

const Sparkles = () => (
  <IconPlaceholder
    hugeicons="SparklesIcon"
    lucide="SparklesIcon"
    tabler="IconSparkles"
    phosphor="SparkleIcon"
    remixicon="RiSparklingLine"
    aria-hidden
  />
)
