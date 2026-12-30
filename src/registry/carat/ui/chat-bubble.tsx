"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { inputFill, onFieldColors } from "@/registry/carat/ui/input"

const tint =
  "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]"

/**
 * One message between people: a ChatBubble, and what belongs under it, such as
 * its Reactions. Messages of the same person in a row are joined.
 */
function ChatMessage({
  className,
  from,
  joined = false,
  avatar,
  label = from === "me" ? "You" : undefined,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  from: "me" | "them"
  /** Sits close to the message before it, which is from the same person. */
  joined?: boolean
  /** For groups: a small Avatar, or null to keep its place empty. */
  avatar?: React.ReactNode
  /** Who it is from, for screen readers. */
  label?: string
}) {
  return (
    <div
      data-slot="chat-message"
      data-from={from}
      data-joined={joined || undefined}
      className={cn(
        "grid w-full min-w-0 pt-3 data-joined:pt-[3px]",
        from === "me" ? "justify-items-end" : "justify-items-start",
        avatar === undefined
          ? "grid-cols-[minmax(0,1fr)]"
          : "grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 *:col-start-2",
        className
      )}
      {...props}
    >
      {label && <span className="sr-only">{label}</span>}
      {avatar && (
        // Beside the bubble, and not beside what is under it.
        <div className="col-start-1! row-start-1 self-end">{avatar}</div>
      )}
      {children}
    </div>
  )
}

function ChatBubble({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-bubble"
      className={cn(
        "flex max-w-[min(85%,28rem)] min-w-0 flex-col gap-1 rounded-[calc(var(--radius-card,24px)-4px)] px-3.5 py-2 text-[15px]/5 font-medium wrap-anywhere text-foreground",
        "in-data-[from=me]:rounded-ee-lg in-data-[from=them]:rounded-es-lg",
        "in-data-joined:in-data-[from=me]:rounded-se-lg in-data-joined:in-data-[from=them]:rounded-ss-lg",
        inputFill,
        "in-data-[from=me]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
        onFieldColors,
        className
      )}
      {...props}
    />
  )
}

/** Who wrote it, in a group. Give each person a color with className. */
function ChatName({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="chat-name"
      dir="auto"
      className={cn(
        "max-w-full self-start truncate text-[13px]/[18px] font-bold text-[color:var(--link,var(--primary))]",
        className
      )}
      {...props}
    />
  )
}

type Status = "sending" | "sent" | "read" | "failed"

const statusLabels: Record<Status, string> = {
  sending: "Sending",
  sent: "Sent",
  read: "Read",
  failed: "Not sent",
}

/** Where a message is on its way to the other person. */
function ChatStatus({
  className,
  status,
  label = statusLabels[status],
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  status: Status
  /** For screen readers. */
  label?: string
}) {
  // What a page starts with is there at once. A change fades in.
  const [first] = React.useState(status)

  return (
    <span
      data-slot="chat-status"
      data-status={status}
      className={cn(
        "inline-flex size-4 shrink-0 data-[status=failed]:text-[color:var(--danger,var(--destructive))] data-[status=read]:text-[color:var(--link,var(--primary))] [&_svg]:size-4",
        className
      )}
      {...props}
    >
      <span
        key={status}
        aria-hidden
        className={cn(
          "inline-flex",
          status !== first &&
            "transition-[opacity,scale] duration-250 ease-out starting:scale-60 starting:opacity-0 motion-reduce:transition-none"
        )}
      >
        {icons[status]}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

const icons: Record<Status, React.ReactNode> = {
  sending: (
    <IconPlaceholder
      hugeicons="Clock01Icon"
      lucide="ClockIcon"
      tabler="IconClock"
      phosphor="ClockIcon"
      remixicon="RiTimeLine"
    />
  ),
  sent: (
    <IconPlaceholder
      hugeicons="Tick02Icon"
      lucide="CheckIcon"
      tabler="IconCheck"
      phosphor="CheckIcon"
      remixicon="RiCheckLine"
    />
  ),
  read: (
    <IconPlaceholder
      hugeicons="TickDouble02Icon"
      lucide="CheckCheckIcon"
      tabler="IconChecks"
      phosphor="ChecksIcon"
      remixicon="RiCheckDoubleLine"
    />
  ),
  failed: (
    <IconPlaceholder
      hugeicons="AlertCircleIcon"
      lucide="CircleAlertIcon"
      tabler="IconAlertCircle"
      phosphor="WarningCircleIcon"
      remixicon="RiErrorWarningLine"
    />
  ),
}

type TimeProps = {
  /** When it was sent, as people read it, such as "12:41". */
  time?: string
  /** For your own messages. */
  status?: Status
  /** A word before the time, such as "Edited". */
  note?: string
}

/** The time of a message. ChatText and the other parts have it already. */
function ChatTime({
  className,
  time,
  status,
  note,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & TimeProps) {
  return (
    <span
      data-slot="chat-time"
      className={cn(
        "inline-flex shrink-0 items-center gap-1 text-xs/4 font-semibold whitespace-nowrap text-muted-foreground tabular-nums select-none",
        className
      )}
      {...props}
    >
      {note && <span>{note}</span>}
      {time && <time>{time}</time>}
      {status && <ChatStatus status={status} />}
    </span>
  )
}

/** The words. The time takes the free end of the last line when it fits. */
function ChatText({
  className,
  time,
  status,
  note,
  children,
  ...props
}: React.ComponentProps<"div"> & TimeProps) {
  return (
    <div
      data-slot="chat-text"
      className={cn(
        "flow-root whitespace-pre-wrap [unicode-bidi:plaintext] [&_a]:text-[color:var(--link,var(--primary))] [&_a]:underline [&_a]:underline-offset-2",
        className
      )}
      {...props}
    >
      {children}
      {(time || status) && (
        <ChatTime
          time={time}
          status={status}
          note={note}
          className="float-end ms-2 mt-1"
        />
      )}
    </div>
  )
}

/** What a message answers. With onClick it can take people there. */
function ChatQuote({
  className,
  name,
  onClick,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "name"> & { name: string }) {
  const Comp = (onClick ? "button" : "div") as "button"

  return (
    <Comp
      data-slot="chat-quote"
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        tint,
        "mt-0.5 flex w-full min-w-0 flex-col rounded-xl px-2.5 py-1.5 text-start text-[13px] outline-ring transition-opacity duration-150 focus-visible:outline-2 [button&]:cursor-pointer [button&]:hover:opacity-80",
        className
      )}
      {...props}
    >
      <span
        dir="auto"
        className="max-w-full self-start truncate leading-[18px] font-bold text-[color:var(--link,var(--primary))]"
      >
        {name}
      </span>
      <span dir="auto" className="max-w-full self-start truncate leading-4">
        {children}
      </span>
    </Comp>
  )
}

// Keeps 4 pixels to the edge of the bubble.
const mediaClasses = [
  "relative -mx-2.5 block w-60 max-w-[calc(100%+1.25rem)] min-w-[calc(100%+1.25rem)] overflow-hidden rounded-2xl bg-secondary outline-offset-2 outline-ring first:-mt-1 last:-mb-1 focus-visible:outline-2 [button&]:cursor-pointer",
  // Inside a corner of the bubble that is less round.
  "in-data-[from=me]:last:rounded-ee-[4px] in-data-[from=them]:last:rounded-es-[4px]",
  "in-data-joined:in-data-[from=me]:first:rounded-se-[4px] in-data-joined:in-data-[from=them]:first:rounded-ss-[4px]",
]

const mediaTimeClasses =
  "absolute end-2 bottom-2 rounded-full bg-black/50 px-2 py-0.5 text-white [&_[data-slot=chat-status]]:text-white!"

/**
 * The place of a picture or a video. Without a size it starts as 4 to 3, and
 * moves to the shape of the file once that is known. What is very tall or very
 * wide is cut off at its edges.
 */
function useMediaShape(width?: number, height?: number) {
  const [found, setFound] = React.useState<number>()
  const isGiven = Boolean(width && height)

  return {
    style: {
      aspectRatio: isGiven ? `${width} / ${height}` : `${found ?? 4 / 3} / 1`,
    },
    className: cn(
      !isGiven && "duration-300 ease-out motion-safe:transition-[aspect-ratio]"
    ),
    measure: (width: number, height: number) => {
      if (width && height) setFound(Math.min(3, Math.max(0.6, width / height)))
    },
  }
}

/**
 * A picture. It keeps 4 pixels to the edge of the bubble. Put a ChatText under
 * it for a caption, or give it the time itself.
 */
function ChatPhoto({
  className,
  style,
  src,
  alt,
  width,
  height,
  time,
  status,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> &
  TimeProps & {
    src: string
    /** What it shows, for people who cannot see it. */
    alt: string
    /**
     * Of the picture, so its place is kept until it is there. Without them the
     * place changes its shape once it has loaded.
     */
    width?: number
    height?: number
  }) {
  const Comp = (onClick ? "button" : "div") as "button"
  const shape = useMediaShape(width, height)
  const measure = (image: HTMLImageElement | null) => {
    if (image?.complete) shape.measure(image.naturalWidth, image.naturalHeight)
  }

  return (
    <Comp
      data-slot="chat-photo"
      type={onClick ? "button" : undefined}
      onClick={onClick}
      style={{ ...shape.style, ...style }}
      className={cn(mediaClasses, shape.className, className)}
      {...props}
    >
      <img
        // It may have loaded before React was there to hear it.
        ref={measure}
        onLoad={(event) => measure(event.currentTarget)}
        src={src}
        alt={alt}
        width={width}
        height={height}
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      {time && (
        <ChatTime time={time} status={status} className={mediaTimeClasses} />
      )}
    </Comp>
  )
}

/** A file to open or to save. */
function ChatFile({
  className,
  name,
  detail,
  time,
  status,
  ...props
}: Omit<React.ComponentProps<"a">, "children"> &
  TimeProps & {
    name: string
    /** Such as its size. */
    detail?: string
  }) {
  return (
    <div
      data-slot="chat-file"
      className="-mx-1 flex min-w-0 items-end gap-3 py-0.5"
    >
      <a
        download={name}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2.5 rounded-[calc(var(--radius-row,18px)-4px)] outline-ring transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2",
          className
        )}
        {...props}
      >
        <span
          aria-hidden
          className={cn(
            tint,
            "flex size-10 shrink-0 items-center justify-center rounded-[calc(var(--radius-row,18px)-4px)] text-[color:var(--primary-tint-foreground,var(--primary))] [&_svg]:size-5"
          )}
        >
          <IconPlaceholder
            hugeicons="File02Icon"
            lucide="FileTextIcon"
            tabler="IconFileText"
            phosphor="FileTextIcon"
            remixicon="RiFileTextLine"
          />
        </span>
        <span className="flex min-w-0 flex-col">
          <span dir="auto" className="max-w-full self-start truncate font-bold">
            {name}
          </span>
          {detail && (
            <span className="truncate text-[13px]/4 text-muted-foreground">
              {detail}
            </span>
          )}
        </span>
      </a>
      <ChatTime time={time} status={status} />
    </div>
  )
}

/** Under a message that was not sent. */
function ChatRetry({
  className,
  children = "Not sent. Try again",
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="chat-retry"
      className={cn(
        "relative mt-1 cursor-pointer rounded-md px-1 text-[13px]/[18px] font-bold text-[color:var(--danger,var(--destructive))] outline-ring hover:underline focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export {
  ChatBubble,
  ChatFile,
  ChatMessage,
  ChatName,
  ChatPhoto,
  ChatQuote,
  ChatRetry,
  ChatStatus,
  ChatText,
  ChatTime,
  mediaClasses,
  mediaTimeClasses,
  useMediaShape,
}
