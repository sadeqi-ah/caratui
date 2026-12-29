import type { Metadata } from "next"
import Link from "next/link"
import { preload } from "react-dom"

import { Appear } from "@/components/site/appear"
import { BlockPicture } from "@/components/site/block-picture"
import { CodeBlock } from "@/components/site/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { ColorCard, IconCard } from "@/components/site/make-it-yours"
import { JsonLd } from "@/components/site/json-ld"
import { TabsTour } from "@/components/site/tabs-tour"
import { registryUrl } from "@/docs/pages"
import { basePath } from "@/lib/base-path"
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
import {
  pageMetadata,
  repositoryUrl,
  siteDescription,
  siteName,
  urlOf,
} from "@/lib/site"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/carat/ui/button"

const title = `${siteName}: components for wallets, mini apps and websites`

export const metadata: Metadata = {
  ...pageMetadata({ title, description: siteDescription, path: "/", image: "home" }),
  // It has the name of the site already.
  title: { absolute: title },
}

export default function HomePage() {
  // The first things to see, which their frames only ask for much later.
  for (const name of ["wallet-home", "swap"])
    preload(`${basePath}/preview/${name}`, {
      as: "fetch",
      crossOrigin: "anonymous",
    })

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6 sm:pb-32">
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "WebSite",
              name: siteName,
              url: urlOf("/"),
              description: siteDescription,
            },
            {
              "@type": "SoftwareSourceCode",
              name: siteName,
              description: siteDescription,
              url: urlOf("/"),
              codeRepository: repositoryUrl,
              programmingLanguage: "TypeScript",
              runtimePlatform: "React",
              license: `${repositoryUrl}/blob/main/LICENSE`,
            },
          ],
        }}
      />
      <div className="grid grid-cols-1 items-center gap-10 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-12 lg:pt-6">
        <header className="flex flex-col items-start gap-6">
          <h1 className="animate-rise text-[2.5rem]/12 font-extrabold text-balance sm:text-6xl/16 lg:text-5xl/14 xl:text-6xl/16">
            Components for wallets, mini apps and websites
          </h1>
          <p className="animate-rise delay-in-80 max-w-140 text-[19px]/7 font-medium text-pretty text-muted-foreground">
            Made for TON and Telegram, and at home anywhere else. You copy the
            code with the shadcn CLI, and it is yours to change.
          </p>
          <div className="flex animate-rise delay-in-160 flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/docs/install">Get started</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/components">Browse components</Link>
            </Button>
          </div>
        </header>
        <div
          className="flex animate-rise delay-in-80 justify-center gap-6 overflow-hidden rounded-[32px] bg-primary-tint px-8 pt-8 max-sm:h-100 sm:rounded-[40px] sm:py-8"
        >
          <Phone name="wallet-home" entrance="animate-rise-far" />
          <Phone
            name="swap"
            inverted
            entrance="animate-rise-far delay-in-120"
            className="max-sm:hidden"
          />
        </div>
      </div>

      <section aria-labelledby="parts" className="pt-20 sm:pt-28">
        <Appear className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h2
              id="parts"
              className="text-[2rem]/10 font-extrabold sm:text-[2.5rem]/12"
            >
              Small parts that fit together
            </h2>
            <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
              From a button to a table with filters, in light and dark.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/components">All components</Link>
          </Button>
        </Appear>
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
          <Column delay={90}>
            <Tile>
              <ChartExample />
            </Tile>
            <Tile className="gap-8">
              <TabsTour>
                <TabsExample />
              </TabsTour>
              <SliderExample />
            </Tile>
            <AlertExample />
          </Column>
          <Column delay={180} className="md:max-lg:hidden">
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
        aria-labelledby="pages"
        className="grid grid-cols-1 items-center gap-10 pt-20 sm:pt-32 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-12"
      >
        <Appear className="flex flex-col items-start gap-4">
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
        </Appear>
        <Appear
          delay={90}
          className="overflow-hidden rounded-[32px] bg-primary-tint ps-5 pt-5 sm:ps-10 sm:pt-10"
        >
          <BlockPicture
            name="dashboard"
            width={1120}
            height={820}
            className="rounded-tl-3xl"
          />
        </Appear>
      </section>

      <div className="grid grid-cols-1 gap-6 pt-20 sm:pt-32 lg:grid-cols-2">
        <Appear className="grid">
          <ColorCard />
        </Appear>
        <Appear delay={90} className="grid">
          <IconCard />
        </Appear>
      </div>

      <section
        id="install"
        aria-labelledby="install-title"
        className="grid grid-cols-1 gap-10 pt-20 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)]"
      >
        <Appear className="flex flex-col gap-4">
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
        </Appear>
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

function Column({ className, ...props }: React.ComponentProps<typeof Appear>) {
  return (
    <Appear
      className={cn("flex min-w-0 flex-col gap-6 *:max-w-none", className)}
      {...props}
    />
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
    <Appear
      as="li"
      delay={(number - 1) * 90}
      className="flex min-w-0 flex-col gap-4"
    >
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
    </Appear>
  )
}
