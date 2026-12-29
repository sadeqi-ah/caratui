"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import { inputFill, onFieldColors } from "@/registry/carat/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/carat/ui/popover"
import { EmojiGrid } from "@/registry/carat/ui/reactions"
import { Reveal } from "@/registry/carat/ui/reveal"
import { Textarea } from "@/registry/carat/ui/textarea"

const formatSeconds = (seconds: number) => {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`
}

type Labels = {
  add?: string
  emoji?: string
  send?: string
  save?: string
  record?: string
  cancel?: string
  recording?: string
}

/**
 * Where people write to each other. The microphone turns into the send button
 * with the first letter. Enter sends, and Shift with Enter starts a new line.
 * On touch screens Enter starts a new line too.
 */
function ChatInput({
  ref,
  className,
  value: givenValue,
  defaultValue = "",
  onValueChange,
  onSend,
  placeholder = "Message",
  editing = false,
  hasFiles = false,
  onFilesAdd,
  accept,
  recording,
  onRecordStart,
  onRecordCancel,
  onRecordSend,
  formatTime = formatSeconds,
  labels = {},
  container,
  children,
  onPointerDown,
  ...props
}: Omit<
  React.ComponentProps<"form">,
  "ref" | "onSubmit" | "defaultValue" | "value"
> & {
  /** The field, such as to focus it. */
  ref?: React.Ref<HTMLTextAreaElement>
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Gets the text without spaces around it. The field is then emptied. */
  onSend: (text: string) => void
  placeholder?: string
  /** The button then saves, in place of sending. */
  editing?: boolean
  /** Lets people send files without a text. */
  hasFiles?: boolean
  /** Shows the button for files. They can also be pasted. */
  onFilesAdd?: (files: File[]) => void
  /** The files to choose from, such as "image/*". */
  accept?: string
  /** While people record. `useVoiceRecorder` gives it. */
  recording?: { seconds: number; levels: number[] } | null
  /** Shows the microphone while there is nothing to send. */
  onRecordStart?: () => void
  onRecordCancel?: () => void
  onRecordSend?: () => void
  formatTime?: (seconds: number) => string
  labels?: Labels
  /** Where the emojis render. The end of the body by default. */
  container?: React.ComponentProps<typeof PopoverContent>["container"]
  /** What goes with the text: a ChatInputReply or ChatInputPhotos. */
  children?: React.ReactNode
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = givenValue ?? ownValue
  const formRef = React.useRef<HTMLFormElement>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const isRecording = Boolean(recording)
  const canSend = hasFiles || value.trim() !== ""
  const isMic = !canSend && !editing && !isRecording && !!onRecordStart

  const setValue = (next: string) => {
    setOwnValue(next)
    onValueChange?.(next)
  }

  const addEmoji = (emoji: string) => {
    const field = formRef.current?.querySelector("textarea")
    const start = field?.selectionStart ?? value.length
    const end = field?.selectionEnd ?? value.length
    setValue(value.slice(0, start) + emoji + value.slice(end))
    // Once the field has the new text.
    requestAnimationFrame(() =>
      field?.setSelectionRange(start + emoji.length, start + emoji.length)
    )
  }

  return (
    <form
      ref={formRef}
      data-slot="chat-input"
      onSubmit={(event) => {
        event.preventDefault()
        if (isRecording) return onRecordSend?.()
        if (!canSend) return
        onSend(value.trim())
        setValue("")
      }}
      // The whole box is the field. This also keeps the keyboard open.
      onPointerDown={(event) => {
        onPointerDown?.(event)
        const target = event.target as HTMLElement
        if (
          !event.currentTarget.contains(target) ||
          target.closest("button, textarea, input, a")
        )
          return
        event.preventDefault()
        event.currentTarget.querySelector("textarea")?.focus()
      }}
      className={cn(
        "flex w-full min-w-0 cursor-text flex-col rounded-[var(--radius-card,24px)] p-1.5 inset-ring-ring transition-shadow duration-150 ease-linear has-[textarea:focus]:inset-ring-2",
        inputFill,
        onFieldColors,
        className
      )}
      {...props}
    >
      {children}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-1">
        <div className="grid min-w-0 *:col-start-1 *:row-start-1">
          <div
            inert={isRecording}
            className={cn(
              "flex min-w-0 items-end gap-1 transition-[opacity,translate] duration-250 ease-out",
              isRecording && "-translate-x-3 opacity-0 rtl:translate-x-3"
            )}
          >
            {onFilesAdd && (
              <>
                <ToolButton
                  aria-label={labels.add ?? "Add files"}
                  onClick={() => fileRef.current?.click()}
                >
                  <IconPlaceholder
                    hugeicons="PlusSignIcon"
                    lucide="PlusIcon"
                    tabler="IconPlus"
                    phosphor="PlusIcon"
                    remixicon="RiAddLine"
                    aria-hidden
                  />
                </ToolButton>
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  multiple
                  accept={accept}
                  onChange={(event) => {
                    onFilesAdd([...(event.target.files ?? [])])
                    // So the same file can be chosen again.
                    event.target.value = ""
                  }}
                />
              </>
            )}
            <Textarea
              ref={ref}
              rows={1}
              dir="auto"
              enterKeyHint="enter"
              placeholder={placeholder}
              aria-label={placeholder}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.shiftKey) return
                // Enter also picks a word in keyboards for Chinese or Japanese.
                if (event.nativeEvent.isComposing || event.keyCode === 229)
                  return
                if (matchMedia("(pointer: coarse)").matches) return
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }}
              onPaste={(event) => {
                const files = [...event.clipboardData.files]
                if (!files.length || !onFilesAdd) return
                event.preventDefault()
                onFilesAdd(files)
              }}
              className={cn(
                "max-h-42 min-h-9 rounded-none bg-transparent px-1 py-2 focus:inset-ring-0 in-[[data-surface=card],[data-slot=card],[data-slot=popover-content]]:bg-transparent",
                !onFilesAdd && "ps-2.5"
              )}
            />
            <Popover>
              <PopoverTrigger asChild>
                <ToolButton
                  aria-label={labels.emoji ?? "Emojis"}
                  // There is a key for them on the keyboard of a phone.
                  className="text-muted-foreground pointer-coarse:hidden"
                >
                  <IconPlaceholder
                    hugeicons="SmileIcon"
                    lucide="SmileIcon"
                    tabler="IconMoodSmile"
                    phosphor="SmileyIcon"
                    remixicon="RiEmotionLine"
                    aria-hidden
                  />
                </ToolButton>
              </PopoverTrigger>
              <PopoverContent
                container={container}
                side="top"
                sideOffset={12}
                align="end"
                aria-label={labels.emoji ?? "Emojis"}
                onCloseAutoFocus={(event) => {
                  event.preventDefault()
                  formRef.current?.querySelector("textarea")?.focus()
                }}
                className="w-84 p-2"
              >
                <EmojiGrid onPick={addEmoji} />
              </PopoverContent>
            </Popover>
          </div>
          {recording && (
            <div className="flex min-w-0 items-center gap-2 transition-[opacity,translate] duration-250 ease-out starting:translate-x-3 starting:opacity-0">
              <ToolButton
                aria-label={labels.cancel ?? "Throw it away"}
                onClick={onRecordCancel}
              >
                <IconPlaceholder
                  hugeicons="Delete02Icon"
                  lucide="Trash2Icon"
                  tabler="IconTrash"
                  phosphor="TrashIcon"
                  remixicon="RiDeleteBinLine"
                  aria-hidden
                />
              </ToolButton>
              <span role="status" className="sr-only">
                {labels.recording ?? "Recording"}
              </span>
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full bg-destructive motion-safe:animate-pulse"
              />
              <span
                role="timer"
                className="shrink-0 text-base/5 font-semibold tabular-nums"
              >
                {formatTime(recording.seconds)}
              </span>
              <span
                aria-hidden
                dir="ltr"
                className="flex h-6 min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden mask-[linear-gradient(to_right,transparent,black_2rem)]"
              >
                {recording.levels.map((level, index) => (
                  <span
                    key={index}
                    style={{ height: `${12 + level * 88}%` }}
                    className="w-[3px] shrink-0 rounded-full bg-destructive"
                  />
                ))}
              </span>
            </div>
          )}
        </div>
        <Button
          size="icon-sm"
          // One button in all states, so it keeps the focus.
          type={isMic ? "button" : "submit"}
          variant={isMic ? "ghost" : "default"}
          aria-label={
            isMic
              ? (labels.record ?? "Record a voice message")
              : editing
                ? (labels.save ?? "Save")
                : (labels.send ?? "Send")
          }
          aria-disabled={(!isMic && !canSend && !isRecording) || undefined}
          onClick={(event) => {
            if (!isMic) return
            // Or it would also send, as the button changes while it is pressed.
            event.preventDefault()
            onRecordStart?.()
          }}
          className="grid size-9 place-items-center *:col-start-1 *:row-start-1 [&_svg]:size-[18px]!"
        >
          <span aria-hidden className={swapClasses(isMic)}>
            <IconPlaceholder
              hugeicons="Mic01Icon"
              lucide="MicIcon"
              tabler="IconMicrophone"
              phosphor="MicrophoneIcon"
              remixicon="RiMicLine"
            />
          </span>
          <span aria-hidden className={swapClasses(!isMic && !editing)}>
            <IconPlaceholder
              hugeicons="ArrowUp02Icon"
              lucide="ArrowUpIcon"
              tabler="IconArrowUp"
              phosphor="ArrowUpIcon"
              remixicon="RiArrowUpLine"
            />
          </span>
          <span aria-hidden className={swapClasses(editing && !isMic)}>
            <IconPlaceholder
              hugeicons="Tick02Icon"
              lucide="CheckIcon"
              tabler="IconCheck"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
            />
          </span>
        </Button>
      </div>
    </form>
  )
}

const swapClasses = (isShown: boolean) =>
  cn(
    "flex transition-[opacity,scale] duration-200 ease-out",
    !isShown && "scale-50 opacity-0"
  )

function ToolButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      className={cn("size-9 [&_svg:not([class*='size-'])]:size-5", className)}
      {...props}
    />
  )
}

/**
 * The message that people answer or change, above the field. Leave it in place
 * and close it with `open`, so it can move away.
 */
function ChatInputReply({
  className,
  open,
  title,
  text,
  type = "reply",
  onClose,
  closeLabel = "Cancel",
}: {
  className?: string
  open: boolean
  /** Whose message it is, or "Edit message". */
  title?: string
  text?: string
  type?: "reply" | "edit"
  onClose: () => void
  closeLabel?: string
}) {
  // What it said stays readable while it closes.
  const [kept, setKept] = React.useState({ title, text, type })
  if (
    open &&
    (kept.title !== title || kept.text !== text || kept.type !== type)
  )
    setKept({ title, text, type })

  return (
    <Reveal open={open}>
      <div
        data-slot="chat-input-reply"
        className={cn(
          "mb-1.5 flex min-w-0 items-center gap-2 rounded-[var(--radius-row,18px)] bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] py-1.5 ps-3 pe-1.5 text-[13px]",
          className
        )}
      >
        <span
          aria-hidden
          className="shrink-0 text-[color:var(--link,var(--primary))] [&_svg]:size-[18px]"
        >
          {kept.type === "reply" ? (
            <IconPlaceholder
              hugeicons="ArrowTurnBackwardIcon"
              lucide="ReplyIcon"
              tabler="IconArrowBackUp"
              phosphor="ArrowBendUpLeftIcon"
              remixicon="RiReplyLine"
            />
          ) : (
            <IconPlaceholder
              hugeicons="PencilEdit02Icon"
              lucide="PencilIcon"
              tabler="IconPencil"
              phosphor="PencilSimpleIcon"
              remixicon="RiPencilLine"
            />
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            dir="auto"
            className="max-w-full self-start truncate leading-[18px] font-bold text-[color:var(--link,var(--primary))]"
          >
            {kept.title}
          </span>
          <span
            dir="auto"
            className="max-w-full self-start truncate leading-4 font-medium"
          >
            {kept.text}
          </span>
        </span>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={closeLabel}
          onClick={onClose}
          className="text-muted-foreground hover:bg-transparent"
        >
          <CloseIcon />
        </Button>
      </div>
    </Reveal>
  )
}

/** The pictures that go with the text. Each child is a ChatInputPhoto. */
function ChatInputPhotos({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-input-photos"
      className={cn("flex min-w-0 flex-wrap", className)}
      {...props}
    />
  )
}

function ChatInputPhoto({
  className,
  src,
  name,
  onRemove,
  removeLabel = "Remove",
}: {
  className?: string
  src: string
  name: string
  onRemove: () => void
  removeLabel?: string
}) {
  return (
    <div
      data-slot="chat-input-photo"
      className={cn(
        "relative me-1.5 mb-1.5 size-16 shrink-0 overflow-hidden rounded-[var(--radius-row,18px)] bg-secondary",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={name} className="size-full object-cover" />
      <button
        type="button"
        aria-label={`${removeLabel}: ${name}`}
        onClick={onRemove}
        className="absolute end-1 top-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white outline-ring transition-colors duration-150 hover:bg-black/70 focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-2 [&_svg]:size-3.5"
      >
        <CloseIcon />
      </button>
    </div>
  )
}

function CloseIcon() {
  return (
    <IconPlaceholder
      hugeicons="Cancel01Icon"
      lucide="XIcon"
      tabler="IconX"
      phosphor="XIcon"
      remixicon="RiCloseLine"
      aria-hidden
    />
  )
}

export { ChatInput, ChatInputPhoto, ChatInputPhotos, ChatInputReply }
