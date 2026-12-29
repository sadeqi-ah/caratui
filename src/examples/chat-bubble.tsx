"use client"

import * as React from "react"

import {
  ChatBubble,
  ChatMessage,
  ChatQuote,
  ChatRetry,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { ConversationNote } from "@/registry/carat/ui/conversation"
import { Reveal } from "@/registry/carat/ui/reveal"

export default function ChatBubbleExample() {
  const [status, setStatus] = React.useState<"failed" | "sending" | "sent">(
    "failed"
  )

  return (
    <div className="flex w-full max-w-sm flex-col">
      <ConversationNote>Today</ConversationNote>
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          <ChatText time="12:36">Hey! Are we still on for tonight?</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="them" label="Sara" joined>
        <ChatBubble>
          <ChatText time="12:36">
            I can be there at seven, or a bit later if you have to work
          </ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me">
        <ChatBubble>
          <ChatQuote name="Sara">I can be there at seven</ChatQuote>
          <ChatText time="12:38" status="read">
            Seven is perfect
          </ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me" joined>
        <ChatBubble>
          <ChatText time="12:41" status={status}>
            I bring the tickets
          </ChatText>
        </ChatBubble>
        <Reveal open={status === "failed"} className="text-end">
          <ChatRetry
            onClick={() => {
              setStatus("sending")
              setTimeout(() => setStatus("sent"), 1200)
            }}
          />
        </Reveal>
      </ChatMessage>
    </div>
  )
}
