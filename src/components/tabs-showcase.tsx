"use client"

import * as React from "react"

import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/carat/ui/tabs"

export function TabsShowcase() {
  return (
    <section aria-label="Tabs" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Tabs</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Tabs ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="min-w-0 py-5">
              <Examples title="On page background" />
            </div>
            <div
              data-surface="card"
              className="-mx-2 min-w-0 rounded-3xl bg-card px-2 py-5 text-card-foreground sm:mx-0 sm:px-5"
            >
              <Examples title="On card" />
            </div>
          </div>
        </section>
      ))}
    </section>
  )
}

const views = ["Assets", "Activity", "NFTs"]
const many = [...views, "Staking", "Collectibles", "Domains", "Connected apps"]

function Examples({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-6">
      <h4 className="text-[13px]/[18px] font-bold text-muted-foreground">
        {title}
      </h4>
      <Example label="Bar" tabs={views} />
      <Example label="Plain" tabs={views} variant="line" />
      <Example
        label="Full width"
        tabs={["Send", "Receive", "Swap"]}
        className="w-full"
      />
      <Example label="Scrolls when it does not fit" tabs={many} />
      <Tabs defaultValue="search">
        <TabsList aria-label="With an icon and a disabled tab">
          <TabsTrigger value="search">
            <IconPlaceholder
              hugeicons="Search01Icon"
              lucide="SearchIcon"
              tabler="IconSearch"
              phosphor="MagnifyingGlassIcon"
              remixicon="RiSearchLine"
              aria-hidden
            />
            Search
          </TabsTrigger>
          <TabsTrigger value="tokens">Tokens</TabsTrigger>
          <TabsTrigger value="nfts" disabled>
            NFTs
          </TabsTrigger>
        </TabsList>
        {["search", "tokens", "nfts"].map((tab) => (
          <TabsContent key={tab} value={tab} className="text-[15px]/5 capitalize">
            {tab}
          </TabsContent>
        ))}
      </Tabs>
      <div dir="rtl" lang="fa">
        <Example
          label="راست به چپ"
          tabs={["دارایی‌ها", "فعالیت", "کلکسیون"]}
          dir="rtl"
        />
      </div>
      <Example label="Vertical" tabs={views} orientation="vertical" />
    </div>
  )
}

function Example({
  label,
  tabs,
  variant,
  className,
  ...props
}: {
  label: string
  tabs: string[]
} & Pick<React.ComponentProps<typeof TabsList>, "variant" | "className"> &
  Pick<React.ComponentProps<typeof Tabs>, "dir" | "orientation">) {
  return (
    <Tabs defaultValue={tabs[0]} {...props}>
      <TabsList aria-label={label} variant={variant} className={className}>
        {tabs.map((tab) => (
          <TabsTrigger key={tab} value={tab}>
            {tab}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab} value={tab} className="text-[15px]/5">
          {tab}
        </TabsContent>
      ))}
    </Tabs>
  )
}
