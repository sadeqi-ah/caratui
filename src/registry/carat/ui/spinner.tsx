import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"

// Icon libraries disagree on the types of strokeWidth and children.
type SpinnerProps = Omit<
  React.ComponentProps<"svg">,
  "strokeWidth" | "children"
>

function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <IconPlaceholder
      hugeicons="Loading03Icon"
      lucide="Loader2Icon"
      tabler="IconLoader"
      phosphor="SpinnerIcon"
      remixicon="RiLoaderLine"
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-[spin_800ms_linear_infinite]", className)}
      {...props}
    />
  )
}

export { Spinner }
