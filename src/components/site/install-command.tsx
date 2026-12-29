"use client"

import * as React from "react"

import { CodeBlock } from "@/components/site/code-block"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

/** How each one runs shadcn, and how it adds a package. */
const managers = {
  pnpm: { shadcn: "pnpm dlx shadcn@latest", add: "pnpm add" },
  npm: { shadcn: "npx shadcn@latest", add: "npm install" },
  yarn: { shadcn: "yarn dlx shadcn@latest", add: "yarn add" },
  bun: { shadcn: "bunx --bun shadcn@latest", add: "bun add" },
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

const useManager = () =>
  React.useSyncExternalStore(subscribe, getManager, () => "pnpm" as const)

/** Remembers the choice for every other command on the site. */
export function ManagerTabs() {
  return (
    <Tabs
      value={useManager()}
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
  )
}

/** How the package manager that was picked runs shadcn. */
export const useShadcn = () => managers[useManager()].shadcn

/** One command, for the package manager that was picked. */
export function Command(props: { shadcn: string } | { packages: string }) {
  const manager = managers[useManager()]
  return (
    <CodeBlock label="Command">
      {"shadcn" in props
        ? `${manager.shadcn} ${props.shadcn}`
        : `${manager.add} ${props.packages}`}
    </CodeBlock>
  )
}

export function InstallCommand({ name }: { name: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ManagerTabs />
      <Command shadcn={`add @carat/${name}`} />
    </div>
  )
}
