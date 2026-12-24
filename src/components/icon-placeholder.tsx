"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"

import { hugeicons, type IconLibraryName } from "@/lib/icon-libraries"

type OtherIcons = typeof import("@/lib/other-icons").componentIcons
type Library = {
  name: Exclude<IconLibraryName, "hugeicons">
  icons: OtherIcons
}

/** Null is Hugeicons, the only library that is there from the start. */
const IconLibraryContext = React.createContext<Library | null>(null)

/** Gets the other libraries when one is first picked. Until then nothing changes. */
export function IconLibraryProvider({
  value,
  children,
}: {
  value: IconLibraryName
  children: React.ReactNode
}) {
  const [icons, setIcons] = React.useState<OtherIcons | null>(null)
  const isNeeded = value !== "hugeicons" && !icons

  React.useEffect(() => {
    if (!isNeeded) return
    let isCurrent = true
    import("@/lib/other-icons").then(({ componentIcons }) => {
      if (isCurrent) setIcons(componentIcons)
    })
    return () => {
      isCurrent = false
    }
  }, [isNeeded])

  const library = React.useMemo(
    () => (value === "hugeicons" || !icons ? null : { name: value, icons }),
    [value, icons]
  )
  return <IconLibraryContext value={library}>{children}</IconLibraryContext>
}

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

  if (!library) {
    const icon = hugeicons[hugeiconsName as keyof typeof hugeicons]
    if (!icon) throw missingIcon("hugeicons", hugeiconsName)
    // HugeiconsIcon types its ref and strokeWidth more narrowly than svg does.
    const rest = props as Omit<
      React.ComponentProps<typeof HugeiconsIcon>,
      "icon"
    >
    return <HugeiconsIcon icon={icon} strokeWidth={2} {...rest} />
  }

  const name = { lucide, tabler, phosphor, remixicon }[library.name]
  const icons: Record<
    string,
    React.ComponentType<React.SVGProps<SVGSVGElement>>
  > = library.icons[library.name] as never
  const Icon = icons[name]
  if (!Icon) throw missingIcon(library.name, name)
  return <Icon {...props} />
}

function missingIcon(library: string, name: string) {
  return new Error(
    `Icon "${name}" from ${library} is not in src/lib/icon-libraries.ts or other-icons.ts`
  )
}
