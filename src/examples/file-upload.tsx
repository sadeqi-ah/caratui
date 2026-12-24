"use client"

import * as React from "react"

import {
  FileUpload,
  FileUploadItem,
  FileUploadList,
  formatFileSize,
} from "@/registry/carat/ui/file-upload"

type Sent = {
  id: number
  name: string
  size: number
  progress: number
  error?: string
}

export default function FileUploadExample() {
  const [files, setFiles] = React.useState<Sent[]>([
    { id: 1, name: "contract.pdf", size: 2_400_000, progress: 66 },
    { id: 2, name: "shop-front.jpg", size: 840_000, progress: 100 },
    {
      id: 3,
      name: "passport-scan.pdf",
      size: 1_100_000,
      progress: 40,
      error: "The connection was lost",
    },
  ])
  const nextId = React.useRef(4)

  // In place of a real upload.
  const isSending = files.some(
    ({ progress, error }) => progress < 100 && !error
  )
  React.useEffect(() => {
    if (!isSending) return
    const timer = setInterval(
      () =>
        setFiles((files) =>
          files.map((file) =>
            file.error
              ? file
              : { ...file, progress: Math.min(100, file.progress + 4) }
          )
        ),
      250
    )
    return () => clearInterval(timer)
  }, [isSending])

  const add = (names: { name: string; size: number; error?: string }[]) =>
    setFiles((files) => [
      ...files,
      ...names.map((file) => ({ ...file, id: nextId.current++, progress: 0 })),
    ])

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <FileUpload
        accept="image/*,.pdf"
        maxSize={10_000_000}
        description="PDF or pictures, up to 10 MB each"
        onFilesAdd={(files) =>
          add(files.map(({ name, size }) => ({ name, size })))
        }
        onFilesReject={(rejected) =>
          add(
            rejected.map(({ file, reason }) => ({
              name: file.name,
              size: file.size,
              error:
                reason === "size"
                  ? "Larger than 10 MB"
                  : "Not a PDF or a picture",
            }))
          )
        }
      />
      <FileUploadList>
        {files.map(({ id, name, size, progress, error }) => (
          <FileUploadItem
            key={id}
            name={name}
            detail={
              progress < 100
                ? `${formatFileSize((size * progress) / 100, "en")} of ${formatFileSize(size, "en")}`
                : formatFileSize(size, "en")
            }
            progress={progress < 100 ? progress : undefined}
            error={error}
            onRetry={
              error === "The connection was lost"
                ? () =>
                    setFiles((files) =>
                      files.map((file) =>
                        file.id === id ? { ...file, error: undefined } : file
                      )
                    )
                : undefined
            }
            onRemove={() =>
              setFiles((files) => files.filter((file) => file.id !== id))
            }
          />
        ))}
      </FileUploadList>
    </div>
  )
}
