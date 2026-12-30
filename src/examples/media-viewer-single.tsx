"use client"

import * as React from "react"

import { MediaViewer } from "@/registry/carat/ui/media-viewer"

const photo = { src: "/examples/lake.jpg", alt: "A lake under a low sun" }

export default function MediaViewerSingleExample() {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="cursor-zoom-in overflow-hidden rounded-3xl outline-offset-2 outline-ring focus-visible:outline-2"
      >
        <img src={photo.src} alt={photo.alt} className="h-48 w-auto" />
      </button>
      <MediaViewer
        items={[{ id: "lake", type: "image", ...photo }]}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
