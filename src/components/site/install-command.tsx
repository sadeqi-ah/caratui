"use client"

import * as React from "react"

import { CodeBlock } from "@/components/site/code-block"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

const managers = {
  pnpm: "pnpm dlx shadcn@latest add",
  npm: "npx shadcn@latest add",
  yarn: "yarn dlx shadcn@latest add",
  bun: "bunx --bun shadcn@latest add",
}
type Manager = keyof typeof managers

const key = "package-manager"
const changed = "carat-package-manager"

function subscribe(update: () => void) {
  window.addEventListener(changed, update)
  window.addEventListener("storage", update)
  return () => {
    window.removeEventListener(changed, update)
    window.removeEventListener("storage", update)
  }
}

function getManager(): Manager {
  try {
    const saved = localStorage.getItem(key)
    if (saved && saved in managers) return saved as Manager
  } catch {
    // Not allowed here, so nothing is remembered.
  }
  return "pnpm"
}

/** Remembers the package manager for the next page. */
export function InstallCommand({ name }: { name: string }) {
  const manager = React.useSyncExternalStore(
    subscribe,
    getManager,
    () => "pnpm" as const
  )

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Tabs
        value={manager}
        onValueChange={(next) => {
          try {
            localStorage.setItem(key, next)
          } catch {
            return
          }
          window.dispatchEvent(new Event(changed))
        }}
      >
        <TabsList aria-label="Package manager">
          {Object.keys(managers).map((name) => (
            <TabsTrigger key={name} value={name}>
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <CodeBlock label="Command">{`${managers[manager]} @carat/${name}`}</CodeBlock>
    </div>
  )
}
