"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"

import {
  componentIcons,
  hugeicons,
  type IconLibraryName,
} from "@/lib/icon-libraries"

const IconLibraryContext = React.createContext<IconLibraryName>("hugeicons")

export const IconLibraryProvider = IconLibraryContext.Provider

/**
 * Stands in for an icon in registry source. On this site it renders the
 * library picked in the header. In a user's project the shadcn CLI replaces it
 * with an import from the iconLibrary set in components.json.
 */
export function IconPlaceholder({
  hugeicons: hugeiconsName,
  lucide,
  tabler,
  phosphor,
  remixicon,
  ...props
}: Record<IconLibraryName, string> & React.ComponentProps<"svg">) {
  const library = React.useContext(IconLibraryContext)

  if (library === "hugeicons") {
    const icon = hugeicons[hugeiconsName as keyof typeof hugeicons]
    if (!icon) throw missingIcon(library, hugeiconsName)
    // HugeiconsIcon types its ref and strokeWidth more narrowly than svg does.
    const rest = props as Omit<
      React.ComponentProps<typeof HugeiconsIcon>,
      "icon"
    >
    return <HugeiconsIcon icon={icon} strokeWidth={2} {...rest} />
  }

  const name = { lucide, tabler, phosphor, remixicon }[library]
  const icons: Record<
    string,
    React.ComponentType<React.SVGProps<SVGSVGElement>>
  > = componentIcons[library] as never
  const Icon = icons[name]
  if (!Icon) throw missingIcon(library, name)
  return <Icon {...props} />
}

function missingIcon(library: string, name: string) {
  return new Error(
    `Icon "${name}" from ${library} is not in src/lib/icon-libraries.ts`
  )
}
