"use client"

import * as React from "react"

import { Switch } from "@/registry/carat/ui/switch"

const states = [
  ["Off", {}],
  ["On", { defaultChecked: true }],
  ["Off, disabled", { disabled: true }],
  ["On, disabled", { defaultChecked: true, disabled: true }],
] as const

export function SwitchShowcase() {
  return (
    <section aria-label="Switch" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Switch</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Switch ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          {(["default", "sm"] as const).map((size) => (
            <div key={size} className="flex flex-wrap gap-x-10 gap-y-5">
              {states.map(([label, props]) => (
                <label
                  key={label}
                  className="flex flex-col items-start gap-3 text-[13px]/[18px] font-bold text-muted-foreground"
                >
                  {size === "sm" ? `${label}, small` : label}
                  <Switch size={size} {...props} />
                </label>
              ))}
            </div>
          ))}
          <div
            data-surface="card"
            className="flex max-w-sm flex-col rounded-3xl bg-card px-4 text-card-foreground"
          >
            <Setting title="Notifications" defaultChecked />
            <Setting title="Hide balance" />
          </div>
          <div
            dir="rtl"
            lang="fa"
            data-surface="card"
            className="flex w-full max-w-sm flex-col rounded-3xl bg-card px-4 text-card-foreground"
          >
            <Setting title="اعلان‌ها" defaultChecked />
          </div>
        </section>
      ))}
    </section>
  )
}

function Setting({
  title,
  ...props
}: { title: string } & React.ComponentProps<typeof Switch>) {
  const id = React.useId()

  return (
    <div className="flex h-14 items-center justify-between gap-4">
      <label htmlFor={id} className="text-base/5 font-semibold">
        {title}
      </label>
      <Switch id={id} {...props} />
    </div>
  )
}
