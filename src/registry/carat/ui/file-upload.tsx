"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import { inputFill } from "@/registry/carat/ui/input"
import { Progress } from "@/registry/carat/ui/progress"
import { Reveal, RevealItem, RevealList } from "@/registry/carat/ui/reveal"

type RejectedFile = {
  file: File
  /** Why it was not taken. */
  reason: "type" | "size"
}

/** The same rules as the accept of an input, which a drop does not follow. */
function isAccepted(file: File, accept?: string) {
  const types = accept?.split(",").map((type) => type.trim().toLowerCase())
  if (!types?.some(Boolean)) return true
  const name = file.name.toLowerCase()
  const mime = file.type.toLowerCase()
  return types.some((type) =>
    type.startsWith(".")
      ? name.endsWith(type)
      : type.endsWith("/*")
        ? mime.startsWith(type.slice(0, -1))
        : type !== "" && mime === type
  )
}

const units = ["byte", "kilobyte", "megabyte", "gigabyte"]

/** 2400000 to "2.4 MB", in the words of the locale. */
function formatFileSize(bytes: number, locale?: string) {
  const power = Math.min(
    units.length - 1,
    Math.floor(Math.log10(Math.max(1, bytes)) / 3)
  )
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: units[power],
    unitDisplay: "short",
    maximumFractionDigits: power > 1 ? 1 : 0,
  }).format(bytes / 1000 ** power)
}

type FileRules = {
  onFilesAdd: (files: File[]) => void
  /** Files of another type, or too large. Tell people about them. */
  onFilesReject?: (files: RejectedFile[]) => void
  /** Such as "image/*,.pdf". */
  accept?: string
  /** In bytes, for each file. */
  maxSize?: number
  multiple?: boolean
}

/** Gives the files that follow the rules, and the others, to their handlers. */
function sortFiles(
  list: FileList | null,
  { onFilesAdd, onFilesReject, accept, maxSize = Infinity, multiple }: FileRules
) {
  if (!list?.length) return
  const files = multiple ? [...list] : [list[0]]
  const added: File[] = []
  const rejected: RejectedFile[] = []
  for (const file of files)
    if (!isAccepted(file, accept)) rejected.push({ file, reason: "type" })
    else if (file.size > maxSize) rejected.push({ file, reason: "size" })
    else added.push(file)
  if (added.length) onFilesAdd(added)
  if (rejected.length) onFilesReject?.(rejected)
}

/**
 * Takes files that are dropped, pasted or chosen. It only gives them to you:
 * sending them, and showing how far they are, is up to the app.
 */
function FileUpload({
  className,
  onFilesAdd,
  onFilesReject,
  accept,
  maxSize,
  multiple = true,
  disabled = false,
  getOverLabel = (count) =>
    count > 1 ? `Let go to add ${count} files` : "Let go to add it",
  children = "Drop files or choose them",
  description,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: Omit<React.ComponentProps<"label">, "htmlFor"> &
  FileRules & {
    disabled?: boolean
    /** What it says while files are held over it. The count can be 0, if the
     * browser does not tell. */
    getOverLabel?: (count: number) => React.ReactNode
    /** What can be sent, such as "PDF or JPG, up to 10 MB". */
    description?: React.ReactNode
  }) {
  // How many files are held over it. Some browsers do not say, and give 0.
  const [over, setOver] = React.useState<number | null>(null)
  const isOver = over !== null
  const take = (list: FileList | null) => {
    if (!disabled)
      sortFiles(list, { accept, maxSize, multiple, onFilesAdd, onFilesReject })
  }

  return (
    <label
      data-slot="file-upload"
      data-over={isOver || undefined}
      onDragEnter={(event) => {
        if (!disabled && event.dataTransfer.types.includes("Files"))
          setOver(event.dataTransfer.items.length)
      }}
      onDragOver={(event) => {
        // Without this the browser opens the file.
        event.preventDefault()
        event.dataTransfer.dropEffect = disabled ? "none" : "copy"
      }}
      onDragLeave={(event) => {
        // Also called on the way to something inside.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setOver(null)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setOver(null)
        take(event.dataTransfer.files)
      }}
      onPaste={(event) => take(event.clipboardData.files)}
      className={cn(
        "relative flex min-h-44 w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-card,24px)] px-6 py-8 text-center transition-colors duration-150",
        "inset-ring-ring has-focus-visible:inset-ring-2 has-aria-invalid:inset-ring has-aria-invalid:inset-ring-[color:var(--danger,var(--destructive))]",
        "has-disabled:cursor-not-allowed has-disabled:opacity-40",
        inputFill,
        // Important, since the fill inside a card is a stronger selector.
        "data-over:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]!",
        className
      )}
      {...props}
    >
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        onChange={(event) => {
          take(event.target.files)
          // So the same file can be chosen again.
          event.target.value = ""
        }}
        className="sr-only"
      />
      {isOver && (
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full"
        >
          <rect
            x="1"
            y="1"
            rx="23"
            fill="none"
            strokeWidth="2"
            strokeDasharray="8 8"
            strokeLinecap="round"
            className="size-[calc(100%-2px)] stroke-ring"
          />
        </svg>
      )}
      <span
        className={cn(
          "pointer-events-none flex size-13 items-center justify-center rounded-full bg-card text-card-foreground transition-[translate] duration-200 ease-out",
          isOver && "motion-safe:-translate-y-1"
        )}
      >
        <IconPlaceholder
          hugeicons="Upload04Icon"
          lucide="UploadIcon"
          tabler="IconUpload"
          phosphor="UploadSimpleIcon"
          remixicon="RiUpload2Line"
          aria-hidden
          className="size-6"
        />
      </span>
      <span className="pointer-events-none flex flex-col gap-0.5">
        <span
          className={cn(
            "text-base/5 font-semibold",
            isOver &&
              "text-[color:var(--primary-tint-foreground,var(--primary))]"
          )}
        >
          {isOver ? getOverLabel(over) : children}
        </span>
        {description && (
          <span className="text-[13px]/[18px] font-medium text-muted-foreground">
            {description}
          </span>
        )}
      </span>
    </label>
  )
}

/** The same in a small place: a button that opens the files of the device. */
function FileUploadButton({
  onFilesAdd,
  onFilesReject,
  accept,
  maxSize,
  multiple = false,
  variant = "secondary",
  size = "sm",
  children = "Choose a file",
  onClick,
  ...props
}: React.ComponentProps<typeof Button> & FileRules) {
  const inputRef = React.useRef<HTMLInputElement>(null)

  return (
    <>
      <Button
        type="button"
        data-slot="file-upload-button"
        variant={variant}
        size={size}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) inputRef.current?.click()
        }}
        {...props}
      >
        {children}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(event) => {
          sortFiles(event.target.files, {
            accept,
            maxSize,
            multiple,
            onFilesAdd,
            onFilesReject,
          })
          event.target.value = ""
        }}
      />
    </>
  )
}

/** The files, one FileUploadItem with a key for each. */
function FileUploadList({
  className,
  children,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="file-upload-list"
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    >
      <RevealList>{children}</RevealList>
    </ul>
  )
}

function FileUploadItem({
  className,
  name,
  detail,
  progress,
  error,
  src,
  onRemove,
  onRetry,
  removeLabel = "Remove",
  retryLabel = "Try again",
  ...props
}: Omit<
  React.ComponentProps<typeof RevealItem>,
  "as" | "appear" | "children"
> & {
  name: string
  /** Such as its size, or how much of it is sent. */
  detail?: React.ReactNode
  /** In percent while it is on its way. Null while nobody can tell. */
  progress?: number | null
  /** What went wrong. Shown in place of the detail. */
  error?: React.ReactNode
  /** A picture of it. */
  src?: string
  onRemove?: () => void
  onRetry?: () => void
  /** The names of the buttons, for screen readers. */
  removeLabel?: string
  retryLabel?: string
}) {
  const nameId = React.useId()
  const hasError = error !== undefined && error !== null && error !== false
  const isImage = /\.(avif|gif|heic|jpe?g|png|svg|webp)$/i.test(name)

  const buttonClasses =
    "relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full outline-hidden transition-colors duration-150 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:after:absolute pointer-coarse:after:-inset-x-0.5 pointer-coarse:after:-inset-y-1.5 [&_svg]:size-5"

  return (
    <RevealItem as="li" data-slot="file-upload-item" {...props}>
      <div className={cn("flex min-w-0 items-center gap-3 py-2", className)}>
        <span
          aria-hidden
          className={cn(
            "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[calc(var(--radius-row,18px)-4px)] [&_svg]:size-5",
            hasError
              ? "bg-[var(--danger-soft,color-mix(in_srgb,var(--destructive)_12%,transparent))] text-[color:var(--danger,var(--destructive))]"
              : "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]"
          )}
        >
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="size-full object-cover" />
          ) : isImage ? (
            <IconPlaceholder
              hugeicons="Image02Icon"
              lucide="ImageIcon"
              tabler="IconPhoto"
              phosphor="ImageIcon"
              remixicon="RiImageLine"
            />
          ) : (
            <IconPlaceholder
              hugeicons="File02Icon"
              lucide="FileTextIcon"
              tabler="IconFileText"
              phosphor="FileTextIcon"
              remixicon="RiFileTextLine"
            />
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span
            id={nameId}
            dir="auto"
            className="max-w-full self-start truncate text-base/5 font-semibold"
          >
            {name}
          </span>
          {(hasError || detail) && (
            <span
              role={hasError ? "alert" : undefined}
              className={cn(
                "text-[13px]/[18px] font-medium tabular-nums",
                hasError
                  ? "text-[color:var(--danger,var(--destructive))]"
                  : "text-muted-foreground"
              )}
            >
              {hasError ? error : detail}
            </span>
          )}
          <Reveal open={progress !== undefined && !hasError}>
            <Progress
              // Full while it leaves, since it is done then.
              value={progress === undefined ? 100 : progress}
              aria-labelledby={nameId}
              className="mt-0.5 h-1"
            />
          </Reveal>
        </div>
        {(onRetry || onRemove) && (
          <span className="-me-1.5 flex shrink-0">
            {onRetry && hasError && (
              <button
                type="button"
                aria-label={`${retryLabel}: ${name}`}
                onClick={onRetry}
                className={buttonClasses}
              >
                <IconPlaceholder
                  hugeicons="RefreshIcon"
                  lucide="RotateCwIcon"
                  tabler="IconRefresh"
                  phosphor="ArrowClockwiseIcon"
                  remixicon="RiRefreshLine"
                  aria-hidden
                />
              </button>
            )}
            {onRemove && (
              <button
                type="button"
                aria-label={`${removeLabel}: ${name}`}
                onClick={onRemove}
                className={cn(buttonClasses, "text-muted-foreground")}
              >
                <IconPlaceholder
                  hugeicons="Cancel01Icon"
                  lucide="XIcon"
                  tabler="IconX"
                  phosphor="XIcon"
                  remixicon="RiCloseLine"
                  aria-hidden
                />
              </button>
            )}
          </span>
        )}
      </div>
    </RevealItem>
  )
}

export {
  FileUpload,
  FileUploadButton,
  FileUploadItem,
  FileUploadList,
  formatFileSize,
  sortFiles,
  type FileRules,
  type RejectedFile,
}
