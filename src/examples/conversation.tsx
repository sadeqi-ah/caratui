"use client"

import * as React from "react"

import { Avatar, AvatarBadge, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  ChatBubble,
  ChatMessage,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import {
  Conversation,
  ConversationHeader,
  ConversationNote,
  ConversationTitle,
  PinnedMessage,
} from "@/registry/carat/ui/conversation"
import { RevealItem, RevealList } from "@/registry/carat/ui/reveal"

const start = [
  "Hey! Are we still on for tonight?",
  "I can be there at seven",
  "We can take the train at half past six, or the one after it",
  "I asked for a table by the window",
  "It is the place by the sea",
  "Bring something warm",
]

export default function ConversationExample() {
  const [messages, setMessages] = React.useState(start)
  const [unread, setUnread] = React.useState(0)
  const isAtEnd = React.useRef(true)

  return (
    <div className="flex h-110 w-full max-w-sm flex-col rounded-3xl bg-background">
      <ConversationHeader>
        <Avatar>
          <AvatarFallback aria-hidden>S</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <ConversationTitle detail="Online" live>
          Sara
        </ConversationTitle>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setMessages([...messages, `Message ${messages.length + 1}`])
            if (!isAtEnd.current) setUnread(unread + 1)
          }}
        >
          New message
        </Button>
      </ConversationHeader>
      <div className="px-3 pb-2">
        <PinnedMessage>Train at 18:30, platform 4</PinnedMessage>
      </div>
      <Conversation
        aria-label="Messages with Sara"
        count={unread}
        onEndChange={(next) => {
          isAtEnd.current = next
          if (next) setUnread(0)
        }}
      >
        <ConversationNote>Today</ConversationNote>
        <RevealList>
          {messages.map((text, index) => (
            <RevealItem key={index}>
              <ChatMessage from="them" label="Sara" joined={index > 0}>
                <ChatBubble>
                  <ChatText time="12:36">{text}</ChatText>
                </ChatBubble>
              </ChatMessage>
            </RevealItem>
          ))}
        </RevealList>
      </Conversation>
    </div>
  )
}
