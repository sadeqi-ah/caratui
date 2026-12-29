"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Attachment } from "@/registry/carat/ui/attachment"
import { Button } from "@/registry/carat/ui/button"
import { sortFiles, type FileRules } from "@/registry/carat/ui/file-upload"
import { inputFill, onFieldColors } from "@/registry/carat/ui/input"
import { Textarea } from "@/registry/carat/ui/textarea"

type PromptContextValue = Partial<FileRules> & {
  value: string
  setValue: (value: string) => void
  canSend: boolean
  answering: boolean
  disabled: boolean
  onStop?: () => void
}

const PromptContext = React.createContext<PromptContextValue | null>(null)

function usePrompt() {
  const context = React.useContext(PromptContext)
  if (!context) throw new Error("This part must be used within a PromptInput.")
  return context
}

/**
 * Where people ask. Enter sends, and Shift with Enter starts a new line. On
 * touch screens Enter starts a new line too, as the send button is right there.
 */
function PromptInput({
  className,
  value: givenValue,
  defaultValue = "",
  onValueChange,
  onSend,
  onStop,
  answering = false,
  hasFiles = false,
  disabled = false,
  onFilesAdd,
  onFilesReject,
  accept,
  maxSize,
  multiple = true,
  onPointerDown,
  children,
  ...props
}: Omit<React.ComponentProps<"form">, "onSubmit" | "defaultValue"> &
  Partial<FileRules> & {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** Gets the text without spaces around it. The field is then emptied. */
    onSend: (text: string) => void
    onStop?: () => void
    /** The send button then stops the answer. People can already type. */
    answering?: boolean
    /** Lets people send files without a text. */
    hasFiles?: boolean
    disabled?: boolean
  }) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = givenValue ?? ownValue
  const setValue = (next: string) => {
    setOwnValue(next)
    onValueChange?.(next)
  }
  const canSend = !disabled && !answering && (hasFiles || value.trim() !== "")

  return (
    <PromptContext
      value={{
        value,
        setValue,
        canSend,
        answering,
        disabled,
        onStop,
        onFilesAdd,
        onFilesReject,
        accept,
        maxSize,
        multiple,
      }}
    >
      <form
        data-slot="prompt-input"
        onSubmit={(event) => {
          event.preventDefault()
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
          "flex w-full min-w-0 cursor-text flex-col gap-2.5 rounded-[calc(var(--radius-card,24px)+2px)] p-2 inset-ring-ring transition-shadow duration-150 ease-linear has-[textarea:focus]:inset-ring-2",
          inputFill,
          onFieldColors,
          className
        )}
        {...props}
      >
        {children}
      </form>
    </PromptContext>
  )
}

/** Grows with its text from one line to eight, then scrolls. */
function PromptInputField({
  className,
  onChange,
  onKeyDown,
  onPaste,
  disabled,
  placeholder,
  "aria-label": label = placeholder,
  ...props
}: Omit<React.ComponentProps<typeof Textarea>, "value" | "defaultValue">) {
  const prompt = usePrompt()

  return (
    <Textarea
      rows={1}
      dir="auto"
      enterKeyHint="enter"
      placeholder={placeholder}
      aria-label={label}
      disabled={disabled ?? prompt.disabled}
      value={prompt.value}
      onChange={(event) => {
        onChange?.(event)
        prompt.setValue(event.target.value)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey)
          return
        // Enter also picks a word in keyboards for Chinese or Japanese.
        if (event.nativeEvent.isComposing || event.keyCode === 229) return
        if (matchMedia("(pointer: coarse)").matches) return
        event.preventDefault()
        event.currentTarget.form?.requestSubmit()
      }}
      onPaste={(event) => {
        onPaste?.(event)
        const { files } = event.clipboardData
        if (event.defaultPrevented || !files.length || !prompt.onFilesAdd)
          return
        event.preventDefault()
        sortFiles(files, { ...prompt, onFilesAdd: prompt.onFilesAdd })
      }}
      className={cn(
        "max-h-42 min-h-7 rounded-none bg-transparent px-2.5 pt-1.5 pb-0.5 focus:inset-ring-0 in-[[data-surface=card],[data-slot=card],[data-slot=popover-content]]:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

/** The files that go with the text. Put it above the field. */
function PromptInputFiles({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-files"
      className={cn("flex min-w-0 flex-wrap gap-2", className)}
      {...props}
    />
  )
}

function PromptInputFile({
  className,
  ...props
}: React.ComponentProps<typeof Attachment>) {
  return (
    <Attachment
      className={cn(
        "gap-2 rounded-[var(--radius-row,18px)] p-1.5 *:first:size-7 *:first:rounded-[10px] *:first:[&_svg]:size-4",
        className
      )}
      {...props}
    />
  )
}

/** The row under the field. The send button goes to its end. */
function PromptInputTools({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 items-center gap-2", className)}
      {...props}
    />
  )
}

/** Opens the files of the device, for the onFilesAdd of the PromptInput. */
function PromptInputAdd({
  className,
  "aria-label": label = "Add files",
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "variant">) {
  const prompt = usePrompt()
  const inputRef = React.useRef<HTMLInputElement>(null)

  return (
    <>
      <Button
        type="button"
        size="icon-sm"
        variant="secondary"
        aria-label={label}
        disabled={prompt.disabled}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "size-9 text-foreground [&_svg:not([class*='size-'])]:size-[18px]",
          className
        )}
        {...props}
      >
        {children ?? (
          <IconPlaceholder
            hugeicons="PlusSignIcon"
            lucide="PlusIcon"
            tabler="IconPlus"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
            aria-hidden
          />
        )}
      </Button>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={prompt.accept}
        multiple={prompt.multiple}
        onChange={(event) => {
          if (prompt.onFilesAdd)
            sortFiles(event.target.files, {
              ...prompt,
              onFilesAdd: prompt.onFilesAdd,
            })
          // So the same file can be chosen again.
          event.target.value = ""
        }}
      />
    </>
  )
}

/** Sends the text. While an answer is being written, it stops it. */
function PromptInputSend({
  className,
  sendLabel = "Send",
  stopLabel = "Stop",
  onClick,
  ...props
}: Omit<
  React.ComponentProps<typeof Button>,
  "size" | "variant" | "children" | "type" | "aria-label"
> & {
  sendLabel?: string
  stopLabel?: string
}) {
  const { canSend, answering, onStop } = usePrompt()
  const isStop = answering && onStop !== undefined

  return (
    <Button
      size="icon-sm"
      // One button in both states, so it keeps the focus.
      type="submit"
      variant={isStop || canSend ? "default" : "secondary"}
      aria-label={isStop ? stopLabel : sendLabel}
      // Not disabled, which would lose the focus after each question.
      aria-disabled={(!isStop && !canSend) || undefined}
      onClick={(event) => {
        onClick?.(event)
        if (!isStop || event.defaultPrevented) return
        // Or it would send what is already typed.
        event.preventDefault()
        onStop()
      }}
      className={cn(
        "ms-auto size-9 [&_svg:not([class*='size-'])]:size-[18px]",
        isStop &&
          "bg-foreground text-background hover:bg-foreground hover:opacity-90",
        className
      )}
      {...props}
    >
      {isStop ? (
        <span aria-hidden className="size-3 rounded-[3px] bg-current" />
      ) : (
        <IconPlaceholder
          hugeicons="ArrowUp02Icon"
          lucide="ArrowUpIcon"
          tabler="IconArrowUp"
          phosphor="ArrowUpIcon"
          remixicon="RiArrowUpLine"
          aria-hidden
        />
      )}
    </Button>
  )
}

export {
  PromptInput,
  PromptInputAdd,
  PromptInputField,
  PromptInputFile,
  PromptInputFiles,
  PromptInputSend,
  PromptInputTools,
}
