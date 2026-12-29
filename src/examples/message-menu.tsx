"use client"

import * as React from "react"

import { Copy, Trash } from "@/components/example-icons"
import {
  ChatBubble,
  ChatMessage,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import {
  MessageMenu,
  MessageMenuContent,
  MessageMenuItem,
  MessageMenuReactions,
  MessageMenuTrigger,
} from "@/registry/carat/ui/message-menu"
import {
  Reactions,
  toggleReaction,
  type Reaction,
} from "@/registry/carat/ui/reactions"

export default function MessageMenuExample() {
  const [reactions, setReactions] = React.useState<Reaction[]>([])
  const toggle = (emoji: string) =>
    setReactions(toggleReaction(reactions, emoji))

  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <MessageMenu>
          <MessageMenuTrigger asChild>
            <ChatBubble>
              <ChatText time="18:02">
                Right-click me, or hold me on a phone
              </ChatText>
            </ChatBubble>
          </MessageMenuTrigger>
          <MessageMenuContent>
            <MessageMenuReactions
              className="pb-1"
              chosen={reactions.map(({ emoji }) => emoji)}
              onPick={toggle}
            />
            <MessageMenuItem>
              <Copy />
              Copy
            </MessageMenuItem>
            <MessageMenuItem variant="destructive">
              <Trash />
              Delete
            </MessageMenuItem>
          </MessageMenuContent>
        </MessageMenu>
        <Reactions items={reactions} onToggle={toggle} />
      </ChatMessage>
    </div>
  )
}
