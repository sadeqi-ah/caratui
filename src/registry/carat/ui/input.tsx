import * as React from "react"

import { cn } from "@/lib/utils"

// Fields have no outline at rest, so the fill has to differ from what is behind
// them. Mark other raised surfaces with data-surface="card". Themes without the
// field colors use muted everywhere, since their page and card often match.
const inputFill =
  "bg-[var(--field-page,var(--muted))] in-[[data-surface=card],[data-slot=card],[data-slot=dialog-content],[data-slot=alert-dialog-content],[data-slot=sheet-content],[data-slot=drawer-content],[data-slot=popover-content]]:bg-[var(--field,var(--muted))]"

// 16px text keeps iOS from zooming in on focus. The focus and error lines are
// inset, so the size never changes.
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-full px-4 text-base/5 font-semibold text-foreground caret-primary",
        "inset-ring-ring outline-hidden transition-shadow duration-150 ease-linear focus:inset-ring-2",
        "aria-invalid:inset-ring-[color:var(--danger,var(--destructive))] not-focus:aria-invalid:inset-ring",
        "placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed disabled:opacity-40",
        "file:me-3 file:border-0 file:bg-transparent file:p-0 file:text-[15px]/5 file:font-bold file:text-foreground",
        inputFill,
        className
      )}
      {...props}
    />
  )
}

export { Input, inputFill }
