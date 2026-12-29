"use client"

import * as React from "react"
import { useComposedRefs } from "radix-ui/internal"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { BadgeCount } from "@/registry/carat/ui/badge"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import { ChatStatus } from "@/registry/carat/ui/chat-bubble"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"

/**
 * The chats of someone, newest first. When their order changes, the rows move
 * to their new place. On a phone the list is a page of its own, so the open
 * chat has no tint there.
 */
function ChatList({
  ref,
  className,
  children,
  ...props
}: React.ComponentProps<"ul">) {
  const listRef = React.useRef<HTMLUListElement>(null)
  const composedRef = useComposedRefs(ref, listRef)
  const places = React.useRef(new Map<Element, number>())

  React.useLayoutEffect(() => {
    const before = places.current
    const now = new Map<Element, number>()
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
    for (const row of listRef.current?.querySelectorAll<HTMLElement>(
      ":scope > [data-slot=chat-row-item]"
    ) ?? []) {
      now.set(row, row.offsetTop)
      const old = before.get(row)
      if (old === undefined || old === row.offsetTop || isCalm) continue
      row.animate(
        [{ translate: `0 ${old - row.offsetTop}px` }, { translate: "0 0" }],
        { duration: 350, easing: "cubic-bezier(0.32,0.72,0,1)" }
      )
    }
    places.current = now
  })

  return (
    <ul
      ref={composedRef}
      data-slot="chat-list"
      className={cn(
        "group/chat-list relative flex w-full min-w-0 flex-col gap-0.5",
        className
      )}
      {...props}
    >
      <HoverHighlight
        as="li"
        items="[data-slot=chat-row]:not([aria-current=true])"
        className="rounded-[calc(var(--radius-card,24px)-4px)]"
      />
      <BlobIndicator
        as="li"
        active="[aria-current=true]"
        items="[data-slot=chat-row]"
        className="rounded-[calc(var(--radius-card,24px)-4px)] max-md:hidden"
      />
      {children}
    </ul>
  )
}

/** One chat. Without a tint of its own, as the list slides one behind the rows. */
function ChatRow({
  className,
  avatar,
  name,
  message,
  sender,
  draft,
  typing,
  time,
  status,
  unread = 0,
  muted = false,
  pinned = false,
  active = false,
  labels = {},
  ...props
}: Omit<React.ComponentProps<"button">, "children" | "name"> & {
  /** A large Avatar. */
  avatar: React.ReactNode
  name: string
  /** The last message, or what it is, such as "Photo". */
  message?: string
  /** Who wrote the last message, in a group. */
  sender?: string
  /** What people started to write here. It takes the place of the message. */
  draft?: string
  /** Such as "Typing". It takes the place of both. */
  typing?: string
  time?: string
  /** Of the last message, when it is yours. */
  status?: React.ComponentProps<typeof ChatStatus>["status"]
  unread?: number
  muted?: boolean
  pinned?: boolean
  /** The chat that is open beside the list. */
  active?: boolean
  /** The words around them, in your language. */
  labels?: { draft?: string; unread?: string; muted?: string; pinned?: string }
}) {
  const text = typing ? "typing" : draft ? `draft ${draft}` : message
  // What the list starts with is there at once. What changes fades in.
  const [first] = React.useState(text)

  return (
    <li data-slot="chat-row-item" className="relative">
      <button
        type="button"
        data-slot="chat-row"
        aria-current={active || undefined}
        className={cn(
          "relative flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-[calc(var(--radius-card,24px)-4px)] px-2.5 py-2 text-start -outline-offset-2 outline-ring focus-visible:outline-2",
          // Until the slider of the list is there.
          "md:group-not-data-indicator/chat-list:aria-[current=true]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
          className
        )}
        {...props}
      >
        {avatar}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-1">
            <span className="flex min-w-0 flex-1 items-center gap-1">
              <span dir="auto" className="truncate text-base/5 font-semibold">
                {name}
              </span>
              {muted && (
                <>
                  <IconPlaceholder
                    hugeicons="NotificationOff01Icon"
                    lucide="BellOffIcon"
                    tabler="IconBellOff"
                    phosphor="BellSlashIcon"
                    remixicon="RiNotificationOffLine"
                    aria-hidden
                    className="size-3.5 shrink-0 text-muted-foreground"
                  />
                  <span className="sr-only">{labels.muted ?? "Muted"}</span>
                </>
              )}
            </span>
            {status && !draft && (
              <ChatStatus status={status} className="text-muted-foreground" />
            )}
            {time && (
              <time className="shrink-0 text-xs/4 font-semibold text-muted-foreground tabular-nums">
                {time}
              </time>
            )}
          </span>
          <span className="flex h-5 min-w-0 items-center gap-2 text-[15px]/5 font-medium text-muted-foreground">
            <span
              key={text}
              className={cn(
                "flex min-w-0 flex-1",
                text !== first &&
                  "transition-opacity duration-300 starting:opacity-0"
              )}
            >
              {/* Its own direction, but at the side of the name. */}
              <span dir="auto" className="truncate">
                {typing ? (
                  <span className="text-[color:var(--link,var(--primary))]">
                    {typing}
                  </span>
                ) : draft ? (
                  <>
                    <span className="text-[color:var(--danger,var(--destructive))]">
                      {labels.draft ?? "Draft:"}
                    </span>{" "}
                    {draft}
                  </>
                ) : (
                  <>
                    {sender && (
                      <span className="text-foreground">{sender}: </span>
                    )}
                    {message}
                  </>
                )}
              </span>
            </span>
            {pinned && (
              <>
                <IconPlaceholder
                  hugeicons="PinIcon"
                  lucide="PinIcon"
                  tabler="IconPin"
                  phosphor="PushPinIcon"
                  remixicon="RiPushpinLine"
                  aria-hidden
                  className="size-4 shrink-0"
                />
                <span className="sr-only">{labels.pinned ?? "Pinned"}</span>
              </>
            )}
            {unread > 0 && (
              <>
                <BadgeCount
                  count={unread}
                  variant={muted ? "secondary" : "default"}
                  className={cn(
                    "transition-[opacity,scale] duration-250 ease-out",
                    !muted && "bg-primary text-primary-foreground"
                  )}
                />
                <span className="sr-only">{labels.unread ?? "unread"}</span>
              </>
            )}
          </span>
        </span>
      </button>
    </li>
  )
}

export { ChatList, ChatRow }
