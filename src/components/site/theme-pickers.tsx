"use client"

import { themeColors } from "@/docs/setup"
import { iconLibraries, type IconLibraryName } from "@/lib/icon-libraries"
import { cn } from "@/lib/utils"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

/** Null is the color of Carat. */
export function ColorPicker({
  value,
  onValueChange,
  className,
}: {
  value: string | null
  onValueChange: (value: string | null) => void
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label="Color"
      className={cn("group/colors relative isolate flex w-fit", className)}
    >
      <BlobIndicator
        active="[data-state=on]"
        items="button"
        className="-z-1"
      />
      {themeColors.map((color) => (
        <button
          key={color.name}
          type="button"
          aria-label={color.name}
          aria-pressed={value === color.value}
          // The blob goes to this one.
          data-state={value === color.value ? "on" : "off"}
          onClick={() => onValueChange(color.value)}
          className="flex size-13 cursor-pointer items-center justify-center rounded-full outline-ring transition-colors duration-200 focus-visible:outline-2 group-not-data-indicator/colors:aria-pressed:bg-primary-tint"
        >
          <span
            className="size-9 rounded-full"
            style={{ backgroundColor: color.show }}
          />
        </button>
      ))}
    </div>
  )
}

export function IconLibraryPicker({
  value,
  onValueChange,
}: {
  value: IconLibraryName
  onValueChange: (value: IconLibraryName) => void
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onValueChange(next as IconLibraryName)}
    >
      <TabsList aria-label="Icon library">
        {Object.entries(iconLibraries).map(([name, title]) => (
          <TabsTrigger key={name} value={name}>
            {title}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
