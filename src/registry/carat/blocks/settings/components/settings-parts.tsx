"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { Answer } from "@/registry/carat/blocks/settings/components/settings-sample"
import { ItemMedia } from "@/registry/carat/ui/item"
import { Switch } from "@/registry/carat/ui/switch"

/** What to tell the person, or null when it worked. */
export async function getProblem(answer: () => Answer) {
  try {
    return (await answer()) || null
  } catch {
    return "Something went wrong. Try again."
  }
}

/** One piece of work at a time, with its name and what went wrong. */
export function useWork() {
  const [busy, setBusy] = React.useState<string | null>(null)
  const [problem, setProblem] = React.useState<string | null>(null)

  const run = async (name: string, work: () => Answer) => {
    setBusy(name)
    setProblem(null)
    const problem = await getProblem(work)
    setBusy(null)
    setProblem(problem)
    return problem === null
  }

  return { busy, problem, setProblem, run }
}

/** Changes at once, and goes back when it could not be saved. */
export function SavedSwitch({
  defaultChecked,
  save,
  onProblem,
  ...props
}: Omit<React.ComponentProps<typeof Switch>, "checked" | "onCheckedChange"> & {
  save: (on: boolean) => Answer
  onProblem: (problem: string | null) => void
}) {
  const [isOn, setOn] = React.useState(defaultChecked ?? false)
  const lastPress = React.useRef(0)

  return (
    <Switch
      checked={isOn}
      onCheckedChange={async (on) => {
        const press = ++lastPress.current
        setOn(on)
        onProblem(null)
        const problem = await getProblem(() => save(on))
        if (!problem || press !== lastPress.current) return
        setOn(!on)
        onProblem(problem)
      }}
      {...props}
    />
  )
}

/** The round icon at the start of a row. */
export function RowIcon({
  tone = "primary",
  className,
  ...props
}: React.ComponentProps<typeof ItemMedia> & {
  tone?: "primary" | "neutral" | "danger"
}) {
  return (
    <ItemMedia
      variant="image"
      className={cn(
        "size-8 [&_svg]:size-4.5!",
        tone === "neutral" && "bg-secondary text-secondary-foreground",
        tone === "danger" &&
          "bg-[var(--danger-soft,color-mix(in_oklab,var(--destructive)_14%,transparent))] text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    />
  )
}

export function Problem({ children }: { children: string | null }) {
  return (
    <p
      role="alert"
      className="px-4 text-[13px]/[18px] font-semibold text-[color:var(--danger,var(--destructive))] empty:hidden"
    >
      {children}
    </p>
  )
}
