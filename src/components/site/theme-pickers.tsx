"use client"

import { themeColors } from "@/docs/setup"
import { iconLibraries, type IconLibraryName } from "@/lib/icon-libraries"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/carat/ui/button"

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
    <div role="group" aria-label="Color" className={cn("flex", className)}>
      {themeColors.map((color) => (
        <button
          key={color.name}
          type="button"
          aria-label={color.name}
          aria-pressed={value === color.value}
          onClick={() => onValueChange(color.value)}
          className="flex size-13 cursor-pointer items-center justify-center rounded-full outline-ring transition-colors duration-200 focus-visible:outline-2 aria-pressed:bg-primary-tint"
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
    <div
      role="group"
      aria-label="Icon library"
      className="flex flex-wrap gap-1"
    >
      {Object.entries(iconLibraries).map(([name, title]) => (
        <Button
          key={name}
          size="sm"
          variant={name === value ? "soft" : "ghost"}
          aria-pressed={name === value}
          onClick={() => onValueChange(name as IconLibraryName)}
        >
          {title}
        </Button>
      ))}
    </div>
  )
}
