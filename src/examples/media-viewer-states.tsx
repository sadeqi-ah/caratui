"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import { MediaViewer, type MediaItem } from "@/registry/carat/ui/media-viewer"

const wait = () => new Promise((done) => setTimeout(done, 2000))

const items: MediaItem[] = [
  {
    id: "slow",
    type: "image",
    // Your server gives the file to people who are signed in.
    src: async () => {
      await wait()
      const response = await fetch("/examples/night.jpg")
      return response.blob()
    },
    alt: "The moon over purple hills",
    title: "One that takes a while",
  },
  {
    id: "missing",
    type: "image",
    src: "/examples/missing.jpg",
    alt: "A picture that is gone",
    title: "One that is gone",
  },
  {
    id: "missing-video",
    type: "video",
    src: "/examples/missing.webm",
    alt: "A video that is gone",
    title: "A video that is gone",
  },
]

export default function MediaViewerStatesExample() {
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open the pictures
      </Button>
      <MediaViewer items={items} open={open} onOpenChange={setOpen} />
    </>
  )
}
