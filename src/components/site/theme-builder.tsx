"use client"

import * as React from "react"

import { IconLibraryProvider } from "@/components/icon-placeholder"
import { CodeBlock } from "@/components/site/code-block"
import { Command } from "@/components/site/install-command"
import { ColorPicker, IconLibraryPicker } from "@/components/site/theme-pickers"
import { iconPackages, themeFonts, tokenGroups } from "@/docs/setup"
import AlertExample from "@/examples/alert"
import AmountExample from "@/examples/amount-input"
import ChartExample from "@/examples/bar-chart"
import ButtonExample from "@/examples/button"
import SearchExample from "@/examples/input-group"
import SliderExample from "@/examples/slider"
import SwitchExample from "@/examples/switch"
import TabsExample from "@/examples/tabs"
import type { IconLibraryName } from "@/lib/icon-libraries"
import {
  colorVariables,
  hiddenIn,
  parseColor,
  useSiteTheme,
} from "@/lib/theme-color"
import { cn } from "@/lib/utils"
import { Quote, QuoteDetail } from "@/registry/carat/components/quote"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import { Field, FieldDescription, FieldError } from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"

const carat = "#1D95E7"

/** Everything on the Themes page that follows the choices. */
export function ThemeBuilder() {
  const [color, setColor] = React.useState<string | null>(null)
  // What is typed, which may not be a color yet.
  const [text, setText] = React.useState(carat)
  const [font, setFont] = React.useState(themeFonts[0])
  const [library, setLibrary] = React.useState<IconLibraryName>("hugeicons")
  useSiteTheme(color, font === themeFonts[0] ? null : font.family)

  const pickColor = (next: string | null) => {
    setColor(next)
    setText(next ?? carat)
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[22.5rem_minmax(0,1fr)]">
        <section
          aria-label="Your theme"
          data-surface="card"
          className="flex min-w-0 flex-col gap-8 rounded-[32px] bg-card p-4 sm:p-6"
        >
          <Choice title="Color">
            <ColorPicker
              value={color}
              onValueChange={pickColor}
              className="justify-between"
            />
            <ColorField
              text={text}
              onTextChange={(next) => {
                setText(next)
                const parsed = parseColor(next)
                if (parsed) setColor(parsed === carat ? null : parsed)
              }}
            />
          </Choice>
          <Choice title="Font">
            <div
              role="group"
              aria-label="Font"
              className="grid grid-cols-2 gap-2"
            >
              {themeFonts.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={item === font}
                  onClick={() => setFont(item)}
                  className="flex cursor-pointer flex-col gap-1 rounded-[20px] bg-field px-4 py-3 text-start text-muted-foreground outline-hidden transition-colors duration-200 inset-ring-ring hover:text-foreground focus-visible:inset-ring-2 aria-pressed:bg-primary-tint aria-pressed:text-primary-tint-foreground"
                >
                  <span
                    aria-hidden
                    style={{ fontFamily: item.family }}
                    className={cn(
                      "text-[26px]/8.5 font-extrabold",
                      item !== font && "text-foreground"
                    )}
                  >
                    Ag
                  </span>
                  <span className="text-[15px]/5 font-medium">{item.name}</span>
                </button>
              ))}
            </div>
          </Choice>
          <Choice title="Icons">
            <IconLibraryPicker value={library} onValueChange={setLibrary} />
          </Choice>
          <div className="flex flex-col items-center gap-2">
            <ThemeWindow color={color} font={font} library={library} />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                pickColor(null)
                setFont(themeFonts[0])
                setLibrary("hugeicons")
              }}
            >
              Start over
            </Button>
          </div>
        </section>
        <IconLibraryProvider value={library}>
          <div className="grid min-w-0 grid-cols-1 items-start gap-6 md:grid-cols-2">
            <Column>
              <Tile>
                <AmountExample />
              </Tile>
              <Quote collapsible={false} rate="1 GRAM ≈ 0.4985 USDT">
                <QuoteDetail label="You get at least">61.94 USDT</QuoteDetail>
                <QuoteDetail label="Price impact">−0.1%</QuoteDetail>
                <QuoteDetail label="Network fee">≈ 0.05 GRAM</QuoteDetail>
              </Quote>
              <Tile>
                <ButtonExample />
              </Tile>
              <Tile>
                <SearchExample />
              </Tile>
            </Column>
            <Column>
              <Tile>
                <ChartExample />
              </Tile>
              <Tile className="gap-8">
                <TabsExample />
                <SliderExample />
                <SwitchExample />
              </Tile>
              <AlertExample />
            </Column>
          </div>
        </IconLibraryProvider>
      </div>
      <Tokens color={color} />
    </>
  )
}

function ColorField({
  text,
  onTextChange,
}: {
  text: string
  onTextChange: (text: string) => void
}) {
  // A color that is still being typed is not a mistake yet.
  const [isLeft, setIsLeft] = React.useState(false)
  const color = parseColor(text)
  const isWrong = isLeft && !color
  const hidden = color && hiddenIn(color)

  return (
    <Field>
      <Input
        aria-label="Your own color"
        aria-invalid={isWrong}
        aria-describedby={isWrong || hidden ? "color-note" : undefined}
        value={text}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="characters"
        maxLength={9}
        dir="ltr"
        onChange={(event) => onTextChange(event.target.value)}
        onFocus={() => setIsLeft(false)}
        onBlur={() => {
          setIsLeft(true)
          if (color) onTextChange(color)
        }}
      />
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

function Choice({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <h2 className="text-[17px]/5 font-semibold">{title}</h2>
      {children}
    </div>
  )
}

function Column({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-6 *:max-w-none">{children}</div>
  )
}

function Tile({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      data-surface="card"
      className={cn(
        "flex min-w-0 flex-col items-center rounded-3xl bg-card px-6 py-9",
        className
      )}
    >
      {children}
    </div>
  )
}

/** The commands and code that bring the choices to a project. */
function ThemeWindow({
  color,
  font,
  library,
}: {
  color: string | null
  font: (typeof themeFonts)[number]
  library: IconLibraryName
}) {
  const items = ["theme", font.item]
    .filter(Boolean)
    .map((item) => `@carat/${item}`)
    .join(" ")

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="lg" className="w-full">
          Get this theme
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-140">
        <DialogHeader className="items-start ps-4 pt-5 text-start sm:ps-6">
          <DialogTitle className="text-[26px]/8.5 font-extrabold">
            Get this theme
          </DialogTitle>
          <DialogDescription className="text-base/6 font-medium">
            For a project that already knows @carat.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="gap-6 pt-2 sm:px-6 sm:[&:not(:has(+[data-slot=dialog-footer]))]:pb-6">
          <Step title={font.item ? "Colors and font" : "Colors"}>
            <Command shadcn={`add ${items}`} />
            {!font.item && <Note>The font of your app stays as it is.</Note>}
          </Step>
          {color && (
            <Step title="Your color, at the end of your CSS file">
              <CodeBlock label="CSS">
                {`:root,\n.dark {\n${Object.entries(colorVariables(color))
                  .map(([name, value]) => `  ${name}: ${value};`)
                  .join("\n")}\n}`}
              </CodeBlock>
              <Note>
                One block for light and dark: the shades mix with the card and
                the text of each.
              </Note>
            </Step>
          )}
          <Step title="Icons, in components.json">
            <CodeBlock>{`"iconLibrary": "${library}"`}</CodeBlock>
            <Command packages={iconPackages[library]} />
          </Step>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

function Step({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h3 className="text-[17px]/5 font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[15px]/5 font-medium text-pretty text-muted-foreground">
      {children}
    </p>
  )
}

/** Every color in both modes, with the picked one in it. */
function Tokens({ color }: { color: string | null }) {
  const own = color ? (colorVariables(color) as React.CSSProperties) : undefined

  return (
    <section aria-labelledby="colors" className="pt-20 sm:pt-28">
      <h2
        id="colors"
        className="text-[2rem]/10 font-extrabold sm:text-[2.5rem]/12"
      >
        Every color
      </h2>
      <p className="max-w-190 pt-2 text-[19px]/7 font-medium text-pretty text-muted-foreground">
        The names are those of shadcn, with a few more. On each line: the color
        in light, then in dark.
      </p>
      <div className="grid grid-cols-1 gap-6 pt-8 lg:grid-cols-2">
        {tokenGroups.map(({ title, tokens }) => (
          <section
            key={title}
            aria-label={title}
            className="flex min-w-0 flex-col gap-4 rounded-3xl bg-card p-4 sm:p-6"
          >
            <h3 className="text-[17px]/5 font-semibold">{title}</h3>
            <ul className="flex flex-col gap-4">
              {tokens.map(([name, use]) => (
                <li key={name} className="flex items-center gap-3 sm:gap-4">
                  <span aria-hidden className="flex shrink-0 gap-2">
                    {["light", "dark"].map((mode) => (
                      <span
                        key={mode}
                        style={own}
                        className={cn(
                          mode,
                          "flex h-10 w-11 items-center justify-center rounded-xl bg-background"
                        )}
                      >
                        <span
                          className="size-6 rounded-full"
                          style={{ backgroundColor: `var(--${name})` }}
                        />
                      </span>
                    ))}
                  </span>
                  <span className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-4">
                    <code className="font-mono text-sm/[22px] sm:w-48 sm:shrink-0">
                      --{name}
                    </code>
                    <span className="text-[15px]/5 font-medium text-muted-foreground">
                      {use}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
