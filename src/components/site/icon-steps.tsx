"use client"

import * as React from "react"

import { CodeBlock } from "@/components/site/code-block"
import { Command } from "@/components/site/install-command"
import { iconPackages } from "@/docs/setup"
import { iconLibraries, type IconLibraryName } from "@/lib/icon-libraries"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

/** What to write and what to install for each icon library. */
export function IconSteps() {
  const [library, setLibrary] = React.useState<IconLibraryName>("hugeicons")

  return (
    <>
      <Tabs
        value={library}
        onValueChange={(next) => setLibrary(next as IconLibraryName)}
        className="min-w-0"
      >
        {/* Five names are wider than a phone. */}
        <div className="-m-1 overflow-x-auto p-1 [scrollbar-width:none]">
          <TabsList aria-label="Icon library" className="w-max">
            {Object.entries(iconLibraries).map(([name, title]) => (
              <TabsTrigger key={name} value={name}>
                {title}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>
      <CodeBlock label="In components.json">
        {`"iconLibrary": "${library}"`}
      </CodeBlock>
      <p className="text-pretty text-muted-foreground">
        Then install the icons themselves. shadcn does not do it for you.
      </p>
      <Command packages={iconPackages[library]} />
    </>
  )
}
