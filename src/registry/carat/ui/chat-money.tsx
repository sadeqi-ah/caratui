"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { ChatTime } from "@/registry/carat/ui/chat-bubble"
import { Reveal } from "@/registry/carat/ui/reveal"
import { TextSwap } from "@/registry/carat/ui/text-swap"

/**
 * Money in a chat: received, sent, or asked for. It only shows it. Your app
 * moves the money, and asks people once more before it does.
 */
function ChatMoney({
  className,
  type,
  amount,
  note,
  time,
  status,
  children,
  ...props
}: React.ComponentProps<"div"> &
  Pick<React.ComponentProps<typeof ChatTime>, "time" | "status"> & {
    type: "received" | "sent" | "request"
    /** With its currency, such as "25 USDT". */
    amount: string
    /** What it is for, or what became of it. */
    note?: string
  }) {
  return (
    <div
      data-slot="chat-money"
      data-type={type}
      className={cn("-mx-0.5 flex w-63 max-w-full flex-col py-1", className)}
      {...props}
    >
      <div className="flex min-w-0 items-end gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))] [&_svg]:size-5"
        >
          <span
            key={type}
            className="flex transition-[opacity,scale] duration-250 ease-out"
          >
            {icons[type]}
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <bdi className="max-w-full self-start truncate text-[17px]/5.5 font-bold tabular-nums">
            {amount}
          </bdi>
          {note && (
            <TextSwap className="max-w-full self-start truncate text-[13px]/4 text-muted-foreground">
              {note}
            </TextSwap>
          )}
        </span>
        <ChatTime time={time} status={status} />
      </div>
      {children}
    </div>
  )
}

const icons = {
  received: (
    <IconPlaceholder
      hugeicons="ArrowDown02Icon"
      lucide="ArrowDownIcon"
      tabler="IconArrowDown"
      phosphor="ArrowDownIcon"
      remixicon="RiArrowDownLine"
    />
  ),
  sent: (
    <IconPlaceholder
      hugeicons="ArrowUp02Icon"
      lucide="ArrowUpIcon"
      tabler="IconArrowUp"
      phosphor="ArrowUpIcon"
      remixicon="RiArrowUpLine"
    />
  ),
  request: (
    <IconPlaceholder
      hugeicons="Clock01Icon"
      lucide="ClockIcon"
      tabler="IconClock"
      phosphor="ClockIcon"
      remixicon="RiTimeLine"
    />
  ),
}

/** The buttons of a request. Close it once people have answered. */
function ChatMoneyActions({
  className,
  open = true,
  children,
}: {
  className?: string
  open?: boolean
  children: React.ReactNode
}) {
  return (
    <Reveal open={open}>
      <div
        data-slot="chat-money-actions"
        className={cn("flex gap-2 pt-3 *:min-w-0 *:flex-1", className)}
      >
        {children}
      </div>
    </Reveal>
  )
}

export { ChatMoney, ChatMoneyActions }
