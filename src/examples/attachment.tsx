"use client"

import * as React from "react"

import { Attachment } from "@/registry/carat/ui/attachment"

export default function AttachmentExample() {
  const [isThere, setThere] = React.useState(true)

  return (
    <div className="flex max-w-full flex-col items-start gap-3">
      <Attachment name="receipt.pdf" detail="240 KB" />
      {isThere && (
        <Attachment
          name="contract-with-the-shop.pdf"
          detail="2.4 MB"
          onRemove={() => setThere(false)}
        />
      )}
    </div>
  )
}
