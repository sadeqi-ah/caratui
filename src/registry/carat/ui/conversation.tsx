"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import { inputFill } from "@/registry/carat/ui/input"
import { MessageList } from "@/registry/carat/ui/message"

/**
 * The messages of a chat, which scroll. A new one moves the others up, unless
 * people scrolled away to read. Then a button brings them back.
 */
function Conversation({
  contentClassName,
  ...props
}: Omit<React.ComponentProps<typeof MessageList>, "following" | "sticky">) {
  return (
    <MessageList
      data-slot="conversation"
      sticky
      contentClassName={cn("justify-end gap-0 px-3 pb-3", contentClassName)}
      {...props}
    />
  )
}

/** Who the chat is with, above its messages. */
function ConversationHeader({
  className,
  ...props
}: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="conversation-header"
      className={cn("flex min-w-0 items-center gap-2.5 p-3", className)}
      {...props}
    />
  )
}

function ConversationTitle({
  className,
  detail,
  live = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Such as "Online", or how many people are in a group. */
  detail?: React.ReactNode
  /** Something happens now: they are online, or typing. */
  live?: boolean
}) {
  return (
    <div
      data-slot="conversation-title"
      className={cn("flex min-w-0 flex-1 flex-col", className)}
      {...props}
    >
      <h2
        dir="auto"
        className="max-w-full self-start truncate text-[17px]/5.5 font-bold"
      >
        {children}
      </h2>
      {detail && (
        <span
          className={cn(
            "flex min-w-0 text-[13px]/4 font-medium transition-colors duration-300",
            live
              ? "text-[color:var(--link,var(--primary))]"
              : "text-muted-foreground"
          )}
        >
          {detail}
        </span>
      )}
    </div>
  )
}

/** A quiet line in the middle: a day, or who joined. */
function ConversationNote({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="conversation-note"
      className={cn("flex justify-center pt-3", className)}
      {...props}
    >
      <span
        className={cn(
          inputFill,
          "rounded-full px-2.5 py-[3px] text-center text-xs/4 font-semibold text-muted-foreground"
        )}
      >
        {children}
      </span>
    </div>
  )
}

/** Where the messages start that people have not seen. */
function ConversationNew({
  className,
  children = "New messages",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="conversation-new"
      className={cn("pt-3", className)}
      {...props}
    >
      <div className="rounded-full bg-[var(--primary-soft,color-mix(in_oklab,var(--primary)_12%,transparent))] py-1 text-center text-[13px]/[18px] font-bold text-[color:var(--primary-soft-foreground,var(--primary))]">
        {children}
      </div>
    </div>
  )
}

/** A message that stays in sight above the others. */
function PinnedMessage({
  className,
  title = "Pinned message",
  onOpen,
  onClose,
  closeLabel = "Unpin",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  title?: string
  /** Takes people to the message. */
  onOpen?: () => void
  onClose?: () => void
  closeLabel?: string
}) {
  return (
    <div
      data-slot="pinned-message"
      className={cn(
        inputFill,
        "flex w-full min-w-0 items-center gap-1 rounded-[var(--radius-row,18px)] pe-2",
        className
      )}
      {...props}
    >
      <button
        type="button"
        disabled={!onOpen}
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[var(--radius-row,18px)] py-2 ps-3 text-start -outline-offset-2 outline-ring focus-visible:outline-2 enabled:cursor-pointer"
      >
        <IconPlaceholder
          hugeicons="PinIcon"
          lucide="PinIcon"
          tabler="IconPin"
          phosphor="PushPinIcon"
          remixicon="RiPushpinLine"
          aria-hidden
          className="size-[18px] shrink-0 text-[color:var(--link,var(--primary))]"
        />
        <span className="flex min-w-0 flex-col text-[13px]">
          <span className="truncate leading-[18px] font-bold text-[color:var(--link,var(--primary))]">
            {title}
          </span>
          <span
            dir="auto"
            className="max-w-full self-start truncate leading-4 font-medium"
          >
            {children}
          </span>
        </span>
      </button>
      {onClose && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={closeLabel}
          onClick={onClose}
          className="text-muted-foreground"
        >
          <IconPlaceholder
            hugeicons="Cancel01Icon"
            lucide="XIcon"
            tabler="IconX"
            phosphor="XIcon"
            remixicon="RiCloseLine"
            aria-hidden
          />
        </Button>
      )}
    </div>
  )
}

export {
  Conversation,
  ConversationHeader,
  ConversationNew,
  ConversationNote,
  ConversationTitle,
  PinnedMessage,
}
