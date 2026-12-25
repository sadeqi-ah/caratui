"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuDescription,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"

type Model = {
  value: string
  label: string
  /** What it is good at, such as "Short questions, at once". */
  description?: React.ReactNode
  disabled?: boolean
}

/** Lets people pick who answers. It fits in a PromptInput. */
function ModelPicker({
  className,
  models,
  value,
  defaultValue = models[0]?.value,
  onValueChange,
  "aria-label": label = "Model",
  container,
  ...props
}: Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "children" | "type"
> & {
  models: Model[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Where the menu renders. The end of the body by default. */
  container?: React.ComponentProps<typeof DropdownMenuContent>["container"]
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const current = value ?? ownValue
  const currentLabel = models.find((model) => model.value === current)?.label

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-slot="model-picker"
          aria-label={currentLabel ? `${label}: ${currentLabel}` : label}
          className={cn(
            "relative inline-flex h-9 min-w-0 cursor-pointer items-center gap-1 rounded-full bg-secondary ps-3.5 pe-3 text-[15px]/5 font-bold text-foreground outline-offset-2 outline-ring transition-colors duration-150 hover:bg-[var(--secondary-hover,color-mix(in_oklab,var(--secondary)_94%,var(--foreground)))] focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-40 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1",
            className
          )}
          {...props}
        >
          <span className="truncate">{currentLabel ?? label}</span>
          <IconPlaceholder
            hugeicons="ArrowDown01Icon"
            lucide="ChevronDownIcon"
            tabler="IconChevronDown"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent container={container} className="w-72">
        <DropdownMenuRadioGroup
          value={current}
          onValueChange={(next) => {
            setOwnValue(next)
            onValueChange?.(next)
          }}
        >
          {models.map((model) => (
            <DropdownMenuRadioItem
              key={model.value}
              value={model.value}
              textValue={model.label}
              disabled={model.disabled}
            >
              <span className="flex min-w-0 flex-col">
                {model.label}
                {model.description && (
                  <DropdownMenuDescription>
                    {model.description}
                  </DropdownMenuDescription>
                )}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { ModelPicker, type Model }
