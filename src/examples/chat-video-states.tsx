"use client"

import * as React from "react"

import {
  ChatBubble,
  ChatMessage,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { ChatVideo } from "@/registry/carat/ui/chat-video"

const wait = () => new Promise((done) => setTimeout(done, 1500))

export default function ChatVideoStatesExample() {
  const tries = React.useRef(0)

  // Asks your server for the file. The first time it does not get it.
  const getVideo = async () => {
    await wait()
    if (tries.current++ === 0) throw new Error("No connection")
    const response = await fetch("/examples/hills.webm")
    return response.blob()
  }

  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          <ChatVideo
            src={getVideo}
            alt="The sun goes over the hills"
            size="68 KB"
          />
          <ChatText time="18:10">Press it to see it fail once</ChatText>
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}
