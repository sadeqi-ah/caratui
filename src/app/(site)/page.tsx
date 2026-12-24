import Link from "next/link"

import { IconPlaceholder } from "@/components/icon-placeholder"
import { BlockPicture } from "@/components/site/block-picture"
import { CodeBlock } from "@/components/site/code-block"
import { HistorySample } from "@/components/site/history-sample"
import { InstallCommand } from "@/components/site/install-command"
import { ColorCard, IconCard } from "@/components/site/make-it-yours"
import { registryUrl } from "@/docs/pages"
import AlertExample from "@/examples/alert"
import AmountExample from "@/examples/amount-input"
import AvatarExample from "@/examples/avatar"
import BadgeExample from "@/examples/badge"
import ChartExample from "@/examples/line-chart"
import QrCodeExample from "@/examples/qr-code"
import SearchExample from "@/examples/input-group"
import SliderExample from "@/examples/slider"
import ToggleExample from "@/examples/toggle-group"
import TabsExample from "@/examples/tabs"
import TokensExample from "@/examples/assets"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/carat/ui/button"

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32">
      <div className="grid grid-cols-1 items-center gap-10 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12 lg:pt-6">
        <header className="flex flex-col items-start gap-6">
          <h1 className="text-[2.5rem]/12 font-extrabold text-balance sm:text-6xl/16 lg:text-5xl/14 xl:text-6xl/16">
            Components for wallets, mini apps and websites
          </h1>
          <p className="max-w-140 text-[19px]/7 font-medium text-pretty text-muted-foreground">
            Made for TON and Telegram, and at home anywhere else. You copy the
            code with the shadcn CLI, and it is yours to change.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/docs/install">Get started</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/components">Browse components</Link>
            </Button>
          </div>
        </header>
        <div
          aria-hidden
          className="flex justify-center gap-6 overflow-hidden rounded-[32px] bg-primary-tint px-8 pt-8 max-sm:h-100 sm:rounded-[40px] sm:py-8"
        >
          <Phone name="wallet-home" />
          <Phone name="swap-persian" rtl inverted className="max-sm:hidden" />
        </div>
      </div>

      <section aria-labelledby="parts" className="pt-20 sm:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2
              id="parts"
              className="text-[2rem]/10 font-extrabold sm:text-[2.5rem]/12"
            >
              Small parts that fit together
            </h2>
            <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
              From a button to a table with filters. Light, dark, and from right
              to left.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/components">All components</Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 items-start gap-6 pt-10 md:grid-cols-2 lg:grid-cols-3">
          <Column>
            <Tile>
              <AmountExample />
            </Tile>
            <TokensExample />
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
            </Tile>
            <AlertExample />
          </Column>
          <Column className="md:max-lg:hidden">
            <Tile>
              <QrCodeExample />
            </Tile>
            <Tile className="gap-7">
              <AvatarExample />
              <BadgeExample />
              <ToggleExample />
            </Tile>
          </Column>
        </div>
      </section>

      <section
        aria-labelledby="direction"
        className="grid grid-cols-1 items-center gap-10 pt-20 sm:pt-32 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-12"
      >
        <div className="flex flex-col items-start gap-4">
          <h2
            id="direction"
            className="text-[2rem]/10 font-extrabold text-balance sm:text-[2.5rem]/12"
          >
            Right to left, down to the details
          </h2>
          <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
            Persian and Arabic were part of the design from the first component.
          </p>
          <ul className="flex flex-col gap-3 font-medium [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0">
            {[
              "Layout, menus and sliders turn around",
              "Amounts and addresses keep their own direction",
              "Vazirmatn is in the library for Persian text",
            ].map((text) => (
              <li key={text} className="flex gap-3">
                <IconPlaceholder
                  hugeicons="Tick02Icon"
                  lucide="CheckIcon"
                  tabler="IconCheck"
                  phosphor="CheckIcon"
                  remixicon="RiCheckLine"
                  aria-hidden
                />
                {text}
              </li>
            ))}
          </ul>
          <Button asChild variant="secondary" className="mt-2">
            <Link href="/docs/install#rtl">Turn it on</Link>
          </Button>
        </div>
        <div
          inert
          aria-hidden
          className="flex h-110 justify-center gap-6 overflow-hidden rounded-[32px] bg-primary-tint px-5 pt-8 sm:h-140 sm:rounded-[40px] sm:px-10 sm:pt-12"
        >
          {(["en", "fa"] as const).map((language) => (
            <div
              key={language}
              className={cn(
                "h-200 w-full max-w-93.5 min-w-0 rounded-t-[32px] bg-background p-4 max-xl:[zoom:0.8]",
                // Two only where both have room for whole amounts.
                language === "en" && "max-md:hidden lg:max-xl:hidden"
              )}
            >
              <HistorySample language={language} />
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="pages"
        className="grid grid-cols-1 items-center gap-10 pt-20 sm:pt-32 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-12"
      >
        <div className="flex flex-col items-start gap-4">
          <h2
            id="pages"
            className="text-[2rem]/10 font-extrabold text-balance sm:text-[2.5rem]/12"
          >
            Whole pages, on every screen
          </h2>
          <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
            Blocks are complete pages with sample data: a wallet, a swap, a
            dashboard. Each has its own form for a phone and for a computer.
          </p>
          <Button asChild variant="secondary" className="mt-2">
            <Link href="/blocks">See the blocks</Link>
          </Button>
        </div>
        <div
          aria-hidden
          className="overflow-hidden rounded-[32px] bg-primary-tint ps-5 pt-5 sm:ps-10 sm:pt-10"
        >
          <BlockPicture
            name="dashboard"
            width={1120}
            height={820}
            className="rounded-tl-3xl"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 pt-20 sm:pt-32 lg:grid-cols-2">
        <ColorCard />
        <IconCard />
      </div>

      <section
        id="install"
        aria-labelledby="install-title"
        className="grid grid-cols-1 gap-10 pt-20 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)]"
      >
        <div className="flex flex-col gap-4">
          <h2
            id="install-title"
            className="max-w-110 text-[2rem]/10 font-extrabold text-balance sm:text-[2.5rem]/12"
          >
            Two steps to the first component
          </h2>
          <p className="max-w-105 text-[19px]/7 font-medium text-pretty text-muted-foreground">
            Carat is a shadcn registry. There is no package to update: the files
            land in your project.
          </p>
          <Button asChild variant="secondary" className="mt-2 self-start">
            <Link href="/docs/install">Icons, colors and the rest</Link>
          </Button>
        </div>
        <ol className="flex min-w-0 flex-col gap-10">
          <InstallStep
            number={1}
            title="Tell shadcn where Carat is, in components.json"
          >
            <CodeBlock>{`"registries": {\n  "@carat": "${registryUrl}"\n}`}</CodeBlock>
          </InstallStep>
          <InstallStep number={2} title="Add what you need">
            <InstallCommand name="button" />
          </InstallStep>
        </ol>
      </section>
    </main>
  )
}

function Phone({
  className,
  ...props
}: React.ComponentProps<typeof BlockPicture>) {
  return (
    <div className={cn("w-full max-w-73 min-w-0", className)}>
      <BlockPicture
        width={374}
        height={748}
        className="rounded-[40px]"
        {...props}
      />
    </div>
  )
}

function Column({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-6 *:max-w-none", className)}>
      {children}
    </div>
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

function InstallStep({
  number,
  title,
  children,
}: {
  number: number
  title: string
  children: React.ReactNode
}) {
  return (
    <li className="flex min-w-0 flex-col gap-4">
      <h3 className="flex items-center gap-3 text-[17px]/5 font-semibold">
        <span
          aria-hidden
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-tint text-[13px]/4 font-bold text-primary-tint-foreground"
        >
          {number}
        </span>
        {title}
      </h3>
      {children}
    </li>
  )
}
