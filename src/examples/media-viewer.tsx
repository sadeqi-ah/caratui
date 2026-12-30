"use client"

import * as React from "react"

import {
  ChatBubble,
  ChatMessage,
  ChatPhoto,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { ChatVideo } from "@/registry/carat/ui/chat-video"
import { MediaViewer, type MediaItem } from "@/registry/carat/ui/media-viewer"

// Everything in the chat that can be opened, in its order.
const items: MediaItem[] = [
  {
    id: "lake",
    type: "image",
    src: "/examples/lake.jpg",
    alt: "A lake under a low sun",
    title: "The lake",
    description: "Sara, today at 18:08",
    downloadName: "lake.jpg",
  },
  {
    id: "hills",
    type: "video",
    src: "/examples/hills.webm",
    poster: "/examples/hills.jpg",
    alt: "The sun goes over the hills",
    title: "From the hotel",
    description: "Sara, today at 18:10",
    downloadName: "hills.webm",
  },
  {
    id: "night",
    type: "image",
    src: "/examples/night.jpg",
    alt: "The moon over purple hills",
    title: "The same hills at night",
    description: "You, today at 21:30",
    downloadName: "night.jpg",
  },
]

export default function MediaViewerExample() {
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)
  const show = (index: number) => () => {
    setIndex(index)
    setOpen(true)
  }

  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          <ChatPhoto
            src="/examples/lake.jpg"
            alt="A lake under a low sun"
            time="18:08"
            onClick={show(0)}
          />
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="them" joined>
        <ChatBubble>
          <ChatVideo
            src="/examples/hills.webm"
            poster="/examples/hills.jpg"
            alt="The sun goes over the hills"
            width={640}
            height={420}
            duration={8}
            size="68 KB"
            onOpen={show(1)}
          />
          <ChatText time="18:10">From the hotel</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me">
        <ChatBubble>
          <ChatPhoto
            src="/examples/night.jpg"
            alt="The moon over purple hills"
            time="21:30"
            status="read"
            onClick={show(2)}
          />
        </ChatBubble>
      </ChatMessage>
      <MediaViewer
        items={items}
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
      />
    </div>
  )
}
