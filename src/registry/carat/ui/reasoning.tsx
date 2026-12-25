"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/carat/ui/collapsible"
import { ShimmerText } from "@/registry/carat/ui/shimmer-text"

/** How an answer came about, for those who want to know. It starts closed. */
function Reasoning(props: React.ComponentProps<typeof Collapsible>) {
  return <Collapsible data-slot="reasoning" {...props} />
}

/** Says how long it took, such as "Thought for 8 seconds". */
function ReasoningTrigger({
  className,
  thinking = false,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof CollapsibleTrigger>,
  "asChild" | "openLabel"
> & {
  /** Lets a light go over the words. */
  thinking?: boolean
}) {
  return (
    <CollapsibleTrigger
      className={cn("text-muted-foreground hover:text-foreground", className)}
      {...props}
    >
      <IconPlaceholder
        hugeicons="SparklesIcon"
        lucide="SparklesIcon"
        tabler="IconSparkles"
        phosphor="SparkleIcon"
        remixicon="RiSparklingLine"
        aria-hidden
        className="size-4 shrink-0"
      />
      <ShimmerText active={thinking} className="text-inherit">
        {children}
      </ShimmerText>
    </CollapsibleTrigger>
  )
}

/** Holds a text, or ReasoningSteps. */
function ReasoningContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsibleContent>) {
  return (
    <CollapsibleContent
      className={cn(
        "pt-2 text-[15px]/5.5 font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function ReasoningSteps({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="reasoning-steps"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      {...props}
    />
  )
}

function ReasoningStep({
  className,
  icon,
  description,
  children,
  ...props
}: React.ComponentProps<"li"> & {
  icon: React.ReactNode
  description?: React.ReactNode
}) {
  return (
    <li
      data-slot="reasoning-step"
      className={cn("group/reasoning-step flex min-w-0 gap-3", className)}
      {...props}
    >
      <span aria-hidden className="flex shrink-0 flex-col items-center gap-1">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground [&_svg]:size-4">
          {icon}
        </span>
        <span className="w-0.5 flex-1 rounded-full bg-border group-last/reasoning-step:hidden" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-px pt-1 pb-3 group-last/reasoning-step:pb-0">
        <span className="text-[15px]/5 font-bold text-foreground">
          {children}
        </span>
        {description && (
          <span className="text-[13px]/[18px] font-medium">{description}</span>
        )}
      </div>
    </li>
  )
}

export {
  Reasoning,
  ReasoningContent,
  ReasoningStep,
  ReasoningSteps,
  ReasoningTrigger,
}
