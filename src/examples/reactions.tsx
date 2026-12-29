"use client"

import * as React from "react"

import {
  ChatBubble,
  ChatMessage,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { Reactions, toggleReaction } from "@/registry/carat/ui/reactions"

export default function ReactionsExample() {
  const [items, setItems] = React.useState([
    { emoji: "👍", count: 3, mine: true },
    { emoji: "❤️", count: 2 },
    { emoji: "😂", count: 1 },
  ])

  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          <ChatText time="18:02">Which place do you like more?</ChatText>
        </ChatBubble>
        <Reactions
          items={items}
          onToggle={(emoji) => setItems(toggleReaction(items, emoji))}
        />
      </ChatMessage>
    </div>
  )
}
