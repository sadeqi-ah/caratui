"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"
import { useComposedRefs } from "radix-ui/internal"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { BadgeCount } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import { CopyButton } from "@/registry/carat/ui/copy-button"
import { ScrollBar } from "@/registry/carat/ui/scroll-area"
import { ShimmerText } from "@/registry/carat/ui/shimmer-text"

// This close to the end counts as the end, in pixels.
const nearEnd = 24

/**
 * The talk, which scrolls. It follows an answer that is being written, until
 * people scroll up to read. Then a button brings them back.
 */
function MessageList({
  ref,
  className,
  contentClassName,
  following = false,
  sticky = false,
  jumpKey,
  count = 0,
  onEndChange,
  endLabel = "Go to the newest message",
  children,
  onScroll,
  onWheel,
  ...props
}: React.ComponentProps<"div"> & {
  /** Set it while an answer is being written. */
  following?: boolean
  /** Also stays at the end when a whole message is added, as between people. */
  sticky?: boolean
  /** Goes to the end when it changes, such as the id of what people just sent. */
  jumpKey?: React.Key
  /** How many new messages wait at the end, for the button that goes there. */
  count?: number
  /** Whether the end is in sight, such as to mark messages as read. */
  onEndChange?: (isAtEnd: boolean) => void
  /** The name of the button that goes to the end. */
  endLabel?: string
  /** For the column of messages, such as its width. */
  contentClassName?: string
}) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const composedRef = useComposedRefs(ref, listRef)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const isStuck = React.useRef(true)
  const lastTop = React.useRef(0)
  const [isAway, setAway] = React.useState(false)

  const goToEnd = (behavior: ScrollBehavior = "instant") =>
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior })

  // Starts at the end, and goes there when a question is sent.
  React.useLayoutEffect(() => {
    if (following) isStuck.current = true
    if (isStuck.current) goToEnd()
  }, [following])

  const [firstJump] = React.useState(jumpKey)
  React.useLayoutEffect(() => {
    if (jumpKey === firstJump) return
    isStuck.current = true
    goToEnd()
  }, [jumpKey, firstJump])

  const endChanged = React.useEffectEvent((isAtEnd: boolean) =>
    onEndChange?.(isAtEnd)
  )
  React.useEffect(() => endChanged(!isAway), [isAway])

  React.useEffect(() => {
    const list = listRef.current
    const content = contentRef.current
    if (!list || !content) return
    let height = list.clientHeight
    const observer = new ResizeObserver(() => {
      // The room also gets smaller when the prompt grows or a keyboard opens.
      const isResized = list.clientHeight !== height
      height = list.clientHeight
      if (isStuck.current && (following || sticky || isResized)) goToEnd()
      setAway(getDistance(list) > nearEnd)
    })
    observer.observe(list)
    observer.observe(content)
    return () => observer.disconnect()
  }, [following, sticky])

  return (
    <ScrollAreaPrimitive.Root
      data-slot="message-list"
      className={cn("relative flex min-h-0 min-w-0 flex-1 flex-col", className)}
    >
      <ScrollAreaPrimitive.Viewport
        ref={composedRef}
        role="log"
        // Lets people scroll it with the keyboard.
        tabIndex={0}
        onScroll={(event) => {
          onScroll?.(event)
          const list = event.currentTarget
          const isAtEnd = getDistance(list) <= nearEnd
          // New words also put the end further away, but only people scroll up.
          if (list.scrollTop < lastTop.current && getDistance(list) > 1)
            isStuck.current = false
          else if (isAtEnd) isStuck.current = true
          lastTop.current = list.scrollTop
          setAway(!isAtEnd)
        }}
        // Before the first pixel, or the next word would pull them back.
        onWheel={(event) => {
          onWheel?.(event)
          if (event.deltaY < 0 && event.currentTarget.scrollTop > 0)
            isStuck.current = false
        }}
        // Hidden texts are absolute. Without relative they would not scroll, and
        // make the page taller.
        className="relative min-h-0 w-full flex-1 overscroll-contain rounded-lg -outline-offset-2 outline-ring focus-visible:outline-2 [&>div]:flex! [&>div]:min-h-full [&>div]:flex-col"
        {...props}
      >
        <div
          ref={contentRef}
          className={cn("flex min-w-0 grow flex-col gap-6", contentClassName)}
        >
          {children}
        </div>
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <Button
        type="button"
        size="icon-sm"
        variant="secondary"
        aria-label={count > 0 ? `${endLabel}, ${count}` : endLabel}
        onClick={() => {
          isStuck.current = true
          const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
          goToEnd(following || isCalm ? "instant" : "smooth")
          listRef.current?.focus({ preventScroll: true })
        }}
        className={cn(
          "absolute inset-x-0 bottom-3 mx-auto h-9 w-fit min-w-9 bg-popover text-popover-foreground [backdrop-filter:var(--glass,none)] shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12)),inset_0_1px_0_var(--glass-edge,transparent),inset_0_0_0_1px_var(--glass-rim,transparent)] transition-[opacity,scale,visibility] duration-200 hover:bg-[var(--surface-accent,var(--accent))]",
          count > 0 && "gap-1.5 ps-2.5 pe-2",
          !isAway && "invisible scale-75 opacity-0"
        )}
      >
        <IconPlaceholder
          hugeicons="ArrowDown02Icon"
          lucide="ArrowDownIcon"
          tabler="IconArrowDown"
          phosphor="ArrowDownIcon"
          remixicon="RiArrowDownLine"
          aria-hidden
        />
        <BadgeCount
          count={count}
          className="bg-primary text-primary-foreground"
        />
      </Button>
    </ScrollAreaPrimitive.Root>
  )
}

const getDistance = (list: HTMLElement) =>
  list.scrollHeight - list.clientHeight - list.scrollTop

/** All that one side says at once: a question, or an answer with its parts. */
function Message({
  className,
  from,
  label = from === "user" ? "You" : "Assistant",
  writing = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  from: "user" | "assistant"
  /** Who it is from, for screen readers. */
  label?: string
  /** Screen readers then wait for the whole answer. */
  writing?: boolean
}) {
  return (
    <div
      data-slot="message"
      data-from={from}
      aria-busy={writing || undefined}
      className={cn(
        "flex w-full min-w-0 flex-col gap-2.5",
        from === "user" ? "items-end ps-[15%]" : "items-start",
        className
      )}
      {...props}
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

/** What people wrote. Answers have no bubble. */
function MessageBubble({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-bubble"
      dir="auto"
      className={cn(
        "max-w-full min-w-0 rounded-[calc(var(--radius-card,24px)-2px)] bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] px-4 py-2.5 text-[15px]/5 font-medium wrap-anywhere whitespace-pre-wrap text-foreground in-data-[from=user]:rounded-ee-lg",
        className
      )}
      {...props}
    />
  )
}

/**
 * The text of an answer. Give it a string, or elements such as p, ul and strong
 * from a Markdown renderer.
 */
function MessageText({
  className,
  writing = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Fades in the new words of a string. */
  writing?: boolean
}) {
  const words =
    writing && typeof children === "string"
      ? children.match(/\s*\S+|\s+$/g)
      : null

  return (
    <div
      data-slot="message-text"
      className={cn(
        "flex w-full min-w-0 flex-col gap-2.5 text-[15px]/5.5 font-medium wrap-anywhere text-foreground",
        // Links in the text, and not the numbers of its sources.
        "[&_a:not([data-slot])]:text-[color:var(--link,var(--primary))] [&_a:not([data-slot])]:underline [&_a:not([data-slot])]:underline-offset-2 [&_strong]:font-bold",
        "[&_ol]:list-decimal [&_ol]:ps-5 [&_ul]:list-disc [&_ul]:ps-5 [&_:is(ol,ul)]:flex [&_:is(ol,ul)]:flex-col [&_:is(ol,ul)]:gap-1.5 [&_li::marker]:text-primary",
        "[&_code]:rounded-md [&_code]:bg-secondary [&_code]:px-1 [&_code]:font-mono [&_code]:text-[13px]",
        className
      )}
      {...props}
    >
      {typeof children === "string" ? (
        <p dir="auto" className="whitespace-pre-wrap">
          {words
            ? // A word that grows stays the same word, so it fades in once.
              words.map((word, index) => <Word key={index}>{word}</Word>)
            : children}
        </p>
      ) : (
        children
      )}
    </div>
  )
}

const Word = React.memo(function Word({ children }: { children: string }) {
  return (
    <span className="motion-safe:animate-[message-word_400ms_ease-out]">
      {children}
    </span>
  )
})

/** What happens before the first word, such as "Looking at your payments". */
function MessageStatus({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** In place of the sparkles. */
  icon?: React.ReactNode
}) {
  return (
    <div
      data-slot="message-status"
      role="status"
      className={cn(
        "flex min-w-0 items-center gap-2 text-[15px]/5 font-bold [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:text-[color:var(--link,var(--primary))]",
        className
      )}
      {...props}
    >
      {icon ?? (
        <IconPlaceholder
          hugeicons="SparklesIcon"
          lucide="SparklesIcon"
          tabler="IconSparkles"
          phosphor="SparkleIcon"
          remixicon="RiSparklingLine"
          aria-hidden
        />
      )}
      <ShimmerText>{children}</ShimmerText>
    </div>
  )
}

/** A quiet line under an answer, such as "You stopped this answer." */
function MessageNote({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="message-note"
      className={cn(
        "text-[13px]/[18px] font-medium text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

/** In place of an answer that did not arrive. */
function MessageError({
  className,
  onRetry,
  retryLabel = "Try again",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  onRetry?: () => void
  retryLabel?: React.ReactNode
}) {
  return (
    <div
      data-slot="message-error"
      role="alert"
      className={cn(
        "flex w-full min-w-0 items-center gap-3 rounded-[calc(var(--radius-card,24px)-4px)] bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] px-4 py-3 text-[15px]/5 font-medium text-[color:var(--danger,var(--destructive))]",
        className
      )}
      {...props}
    >
      <IconPlaceholder
        hugeicons="AlertCircleIcon"
        lucide="CircleAlertIcon"
        tabler="IconAlertCircle"
        phosphor="WarningCircleIcon"
        remixicon="RiErrorWarningLine"
        aria-hidden
        className="size-5 shrink-0"
      />
      <span className="min-w-0 flex-1">{children}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="relative shrink-0 cursor-pointer rounded-sm font-bold underline-offset-2 outline-offset-2 outline-ring hover:underline focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-3"
        >
          {retryLabel}
        </button>
      )}
    </div>
  )
}

/** The small buttons under an answer. */
function MessageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-actions"
      className={cn("-ms-2 flex items-center", className)}
      {...props}
    />
  )
}

const actionClasses =
  "text-muted-foreground pointer-coarse:size-10 [&_svg:not([class*='size-'])]:size-[18px]"

function MessageAction({
  className,
  pressed,
  "aria-label": label,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "variant"> & {
  "aria-label": string
  /** For what is on or off, such as a like. */
  pressed?: boolean
}) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      data-slot="message-action"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        actionClasses,
        "aria-pressed:text-[color:var(--link,var(--primary))]",
        className
      )}
      {...props}
    />
  )
}

function MessageCopy({
  className,
  "aria-label": label = "Copy",
  ...props
}: React.ComponentProps<typeof CopyButton>) {
  return (
    <CopyButton
      size="icon-sm"
      variant="ghost"
      aria-label={label}
      title={label}
      className={cn(actionClasses, className)}
      {...props}
    />
  )
}

type Feedback = "like" | "dislike" | null

/** Two buttons, of which one can be on. */
function MessageFeedback({
  value,
  defaultValue = null,
  onValueChange,
  likeLabel = "Good answer",
  dislikeLabel = "Bad answer",
}: {
  value?: Feedback
  defaultValue?: Feedback
  /** Null when it is taken back. */
  onValueChange?: (value: Feedback) => void
  likeLabel?: string
  dislikeLabel?: string
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const current = value === undefined ? ownValue : value
  const press = (pressed: Feedback) => {
    const next = pressed === current ? null : pressed
    setOwnValue(next)
    onValueChange?.(next)
  }

  return (
    <>
      <MessageAction
        aria-label={likeLabel}
        pressed={current === "like"}
        onClick={() => press("like")}
      >
        <IconPlaceholder
          hugeicons="ThumbsUpIcon"
          lucide="ThumbsUpIcon"
          tabler="IconThumbUp"
          phosphor="ThumbsUpIcon"
          remixicon="RiThumbUpLine"
          aria-hidden
        />
      </MessageAction>
      <MessageAction
        aria-label={dislikeLabel}
        pressed={current === "dislike"}
        onClick={() => press("dislike")}
      >
        <IconPlaceholder
          hugeicons="ThumbsDownIcon"
          lucide="ThumbsDownIcon"
          tabler="IconThumbDown"
          phosphor="ThumbsDownIcon"
          remixicon="RiThumbDownLine"
          aria-hidden
        />
      </MessageAction>
    </>
  )
}

/** Asks for another answer. */
function MessageRetry({
  "aria-label": label = "Answer again",
  ...props
}: Omit<React.ComponentProps<typeof MessageAction>, "aria-label"> & {
  "aria-label"?: string
}) {
  return (
    <MessageAction aria-label={label} {...props}>
      <IconPlaceholder
        hugeicons="RefreshIcon"
        lucide="RotateCwIcon"
        tabler="IconRefresh"
        phosphor="ArrowClockwiseIcon"
        remixicon="RiRefreshLine"
        aria-hidden
      />
    </MessageAction>
  )
}

export {
  Message,
  MessageAction,
  MessageActions,
  MessageBubble,
  MessageCopy,
  MessageError,
  MessageFeedback,
  MessageList,
  MessageNote,
  MessageRetry,
  MessageStatus,
  MessageText,
}
