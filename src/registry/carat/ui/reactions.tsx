"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"
import { inputFill } from "@/registry/carat/ui/input"
import { Reveal, RevealItem, RevealList } from "@/registry/carat/ui/reveal"
import { TextSwap } from "@/registry/carat/ui/text-swap"

type Reaction = {
  emoji: string
  count: number
  /** You chose it too. */
  mine?: boolean
}

/** What people think of a message, under its bubble. */
function Reactions({
  className,
  items,
  onToggle,
  label = "Reactions",
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "onToggle"> & {
  items: Reaction[]
  /** Adds yours, or takes it back. Without it they can only be read. */
  onToggle?: (emoji: string) => void
  /** For screen readers. */
  label?: string
}) {
  return (
    <Reveal open={items.length > 0} className={cn("max-w-[85%]", className)}>
      <div
        role="group"
        aria-label={label}
        data-slot="reactions"
        className="flex flex-wrap pt-1 in-data-[from=me]:justify-end"
        {...props}
      >
        <RevealList>
          {items.map(({ emoji, count, mine = false }) => (
            <RevealItem key={emoji} horizontal className="p-0.5">
              <button
                type="button"
                data-slot="reaction"
                aria-pressed={mine}
                aria-label={`${emoji} ${count}`}
                disabled={!onToggle}
                onClick={() => onToggle?.(emoji)}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px]/[18px] font-bold tabular-nums -outline-offset-2 outline-ring transition-[background-color,color,scale] duration-150 select-none focus-visible:outline-2 enabled:cursor-pointer motion-safe:enabled:active:scale-93",
                  mine
                    ? "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]"
                    : [inputFill, "text-foreground"]
                )}
              >
                <span className="text-sm/5">{emoji}</span>
                <TextSwap>{String(count)}</TextSwap>
              </button>
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </Reveal>
  )
}

/** Adds or takes back one emoji of yours, for a list of reactions. */
function toggleReaction(items: Reaction[], emoji: string): Reaction[] {
  const item = items.find((item) => item.emoji === emoji)
  if (!item) return [...items, { emoji, count: 1, mine: true }]
  const count = item.count + (item.mine ? -1 : 1)
  if (count === 0) return items.filter((other) => other !== item)
  return items.map((other) =>
    other === item ? { emoji, count, mine: !item.mine } : other
  )
}

// The ones people use most, in rows of eight.
const commonEmojis = [
  ..."😀😂🥰😍😎🤔😴😢😭😡😮🙄🤗🥳😅🙃".match(/./gu)!,
  ..."👍👎👏🙏💪👀🔥🎉".match(/./gu)!,
  "❤️",
  ..."💙💯🚀🌊🌞🍕💸".match(/./gu)!,
]

/** Emojis to pick from, in a Popover or a menu. */
function EmojiGrid({
  className,
  emojis = commonEmojis,
  onPick,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  emojis?: string[]
  onPick: (emoji: string) => void
}) {
  return (
    <div
      data-slot="emoji-grid"
      className={cn("relative grid grid-cols-8", className)}
      {...props}
    >
      <HoverHighlight items="button" className="rounded-xl" />
      {emojis.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onPick(emoji)}
          className="relative flex aspect-square min-h-9 cursor-pointer items-center justify-center rounded-xl text-[22px]/7 -outline-offset-2 outline-ring transition-[scale] duration-150 focus-visible:outline-2 motion-safe:active:scale-85"
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}

export { EmojiGrid, Reactions, toggleReaction, type Reaction }
