"use client"

import * as React from "react"

import { CodeText } from "@/components/site/code-block"
import { Button } from "@/registry/carat/ui/button"
import { CopyButton } from "@/registry/carat/ui/copy-button"

/** An example with its code folded below it, so pages stay short. */
export function ExampleCard({
  title,
  code,
  tools,
  children,
}: {
  /** What the example is of, for screen readers. */
  title: string
  code: string
  /** Buttons that change the example. */
  tools?: React.ReactNode
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-3xl bg-card">
      <div className="example-surface">{children}</div>
      <div id={id} hidden={!open} className="border-t border-border">
        <CodeText
          label={`Code: ${title}`}
          className="max-h-140 px-6 py-5 max-sm:px-4"
        >
          {code}
        </CodeText>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border py-2.5 ps-2 pe-3">
        <Button
          size="sm"
          variant="ghost"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {open ? "Hide code" : "Show code"}
          <span className="sr-only"> of {title}</span>
        </Button>
        <div className="flex items-center gap-1">
          {tools}
          <CopyButton
            value={code}
            size="icon-sm"
            variant="ghost"
            aria-label={`Copy the code: ${title}`}
          />
        </div>
      </div>
    </div>
  )
}
