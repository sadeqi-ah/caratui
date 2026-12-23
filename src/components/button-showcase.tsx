"use client"

import * as React from "react"

import { iconLibraries, type IconLibraryName } from "@/lib/icon-libraries"
import {
  IconLibraryProvider,
  IconPlaceholder,
} from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"

const variants = [
  ["Primary", "default"],
  ["Secondary", "secondary"],
  ["Soft", "soft"],
  ["Destructive", "destructive"],
  ["Outline", "outline"],
  ["Ghost", "ghost"],
  ["Link", "link"],
] as const

const sizes = [
  ["Extra small", "xs", "icon-xs"],
  ["Small", "sm", "icon-sm"],
  ["Default", "default", "icon"],
  ["Large", "lg", "icon-lg"],
] as const

const ArrowUp = () => (
  <IconPlaceholder
    hugeicons="ArrowUp02Icon"
    lucide="ArrowUpIcon"
    tabler="IconArrowUp"
    phosphor="ArrowUpIcon"
    remixicon="RiArrowUpLine"
    aria-hidden
  />
)

const ChevronRight = () => (
  <IconPlaceholder
    hugeicons="ArrowRight01Icon"
    lucide="ChevronRightIcon"
    tabler="IconChevronRight"
    phosphor="CaretRightIcon"
    remixicon="RiArrowRightSLine"
    aria-hidden
    className="rtl:-scale-x-100"
  />
)

const Copy = () => (
  <IconPlaceholder
    hugeicons="Copy01Icon"
    lucide="CopyIcon"
    tabler="IconCopy"
    phosphor="CopyIcon"
    remixicon="RiFileCopyLine"
    aria-hidden
  />
)

export function ButtonShowcase() {
  const [library, setLibrary] = React.useState<IconLibraryName>("hugeicons")

  return (
    <IconLibraryProvider value={library}>
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-8 sm:py-20">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="text-[30px]/[38px] font-extrabold">Button</h1>
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mb-2 text-[13px]/[18px] font-bold text-muted-foreground">
              Icons
            </legend>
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
          </fieldset>
        </header>
        <Panel title="Light" className="light" />
        <Panel title="Dark" className="dark" />
      </main>
    </IconLibraryProvider>
  )
}

function Panel({ title, className }: { title: string; className: string }) {
  return (
    <section
      aria-label={title}
      className={`${className} flex flex-col gap-10 rounded-3xl bg-card p-5 text-card-foreground sm:p-10`}
    >
      <h2 className="text-[17px]/5 font-bold">{title}</h2>
      <div className="-m-2 overflow-x-auto p-2">
        <table className="border-separate border-spacing-y-2.5 text-start">
          <thead className="text-[13px]/[18px] text-muted-foreground">
            <tr>
              <td className="w-35" />
              {["Default", "Disabled", "Loading"].map((state) => (
                <th key={state} scope="col" className="w-47.5 text-start">
                  {state}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {variants.map(([label, variant]) => (
              <tr key={variant}>
                <th
                  scope="row"
                  className="pe-4 text-start text-[15px]/5 font-medium"
                >
                  {label}
                </th>
                <td className="pe-4">
                  <Button variant={variant}>Continue</Button>
                </td>
                <td className="pe-4">
                  <Button variant={variant} disabled>
                    Continue
                  </Button>
                </td>
                <td className="pe-4">
                  <Button variant={variant} loading>
                    Continue
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-5">
        {sizes.map(([label, size, iconSize]) => (
          <div key={size} className="flex flex-wrap items-center gap-3">
            <h3 className="w-24 text-[15px]/5 font-medium">{label}</h3>
            <Button size={size}>Continue</Button>
            <Button size={size} variant="secondary">
              <ArrowUp />
              Send
            </Button>
            <Button size={size} variant="outline">
              Details
              <ChevronRight />
            </Button>
            <Button size={size} variant="soft" loading>
              Saving
            </Button>
            {(["default", "outline"] as const).map((variant) => (
              <Button
                key={variant}
                size={iconSize}
                variant={variant}
                aria-label="Copy address"
              >
                <Copy />
              </Button>
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-12 gap-y-8">
        <Example title="With icons">
          <Button>
            <ArrowUp />
            Send
          </Button>
          <Button variant="secondary">
            Details
            <ChevronRight />
          </Button>
        </Example>
        <Example title="Small">
          <Button size="sm">Copy</Button>
          <Button size="sm" variant="soft">
            Max
          </Button>
          <Button size="sm" variant="secondary" loading>
            Saving
          </Button>
        </Example>
        <Example title="Icon only">
          {(
            ["default", "secondary", "soft", "outline", "ghost"] as const
          ).map((variant) => (
            <Button
              key={variant}
              size="icon-sm"
              variant={variant}
              aria-label="Copy address"
            >
              <Copy />
            </Button>
          ))}
        </Example>
        <Example title="Persian">
          <div dir="rtl" lang="fa" className="flex gap-3">
            <Button>
              <ArrowUp />
              ارسال
            </Button>
            <Button variant="secondary">
              جزئیات
              <ChevronRight />
            </Button>
          </div>
        </Example>
      </div>
    </section>
  )
}

function Example({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-[13px]/[18px] font-bold text-muted-foreground">
        {title}
      </h3>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}
