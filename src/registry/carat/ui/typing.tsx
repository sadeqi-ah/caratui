import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Three dots that rise one after another while someone writes. Put it in a
 * ChatBubble, or beside a text.
 */
function TypingDots({
  className,
  label = "Typing",
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  /** For screen readers, such as "Sara is typing". Empty beside a text. */
  label?: string
}) {
  return (
    <span
      data-slot="typing-dots"
      role={label ? "status" : undefined}
      className={cn(
        "inline-flex h-5 items-center gap-1 text-muted-foreground",
        className
      )}
      {...props}
    >
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          aria-hidden
          style={{ animationDelay: `${index * 160}ms` }}
          className="size-1.5 animate-[typing-dot_1.2s_ease-in-out_infinite] rounded-full bg-current opacity-40 motion-reduce:animate-none"
        />
      ))}
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}

/** A line such as "Sara is typing", for a header or the end of a chat. */
function TypingText({
  className,
  children = "Typing",
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="typing-text"
      role="status"
      className={cn(
        "inline-flex min-w-0 items-center gap-2 text-[13px]/4 font-medium text-muted-foreground",
        className
      )}
      {...props}
    >
      <TypingDots label="" className="h-4 text-current" />
      <span className="truncate">{children}</span>
    </span>
  )
}

export { TypingDots, TypingText }
