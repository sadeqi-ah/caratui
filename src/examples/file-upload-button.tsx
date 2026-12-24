"use client"

import * as React from "react"

import { FileUploadButton } from "@/registry/carat/ui/file-upload"

export default function FileUploadButtonExample() {
  const [name, setName] = React.useState<string>()

  return (
    <div className="flex max-w-full items-center gap-3">
      <FileUploadButton onFilesAdd={([file]) => setName(file.name)} />
      <span
        role="status"
        className="min-w-0 truncate text-[13px]/[18px] font-medium text-muted-foreground"
      >
        {name ?? "No file yet"}
      </span>
    </div>
  )
}
