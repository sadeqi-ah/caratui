"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { ChatList, ChatRow } from "@/registry/carat/ui/chat-list"

const chats = [
  { name: "Sara", message: "See you at seven", time: "12:41", unread: 2 },
  { name: "Nima", typing: "Typing", time: "12:30" },
  { name: "Mina", draft: "I will call you when", time: "11:02" },
  {
    name: "Reza",
    message: "Thanks, got it",
    time: "9:15",
    status: "read" as const,
  },
  {
    name: "Carat news",
    message: "Version 2 is here",
    time: "Sun",
    unread: 14,
    muted: true,
  },
]

export default function ChatListExample() {
  const [open, setOpen] = React.useState("Reza")

  return (
    <ChatList className="max-w-sm">
      {chats.map((chat) => (
        <ChatRow
          key={chat.name}
          {...chat}
          unread={open === chat.name ? 0 : chat.unread}
          active={open === chat.name}
          onClick={() => setOpen(chat.name)}
          avatar={
            <Avatar size="lg">
              <AvatarFallback aria-hidden>{chat.name[0]}</AvatarFallback>
            </Avatar>
          }
        />
      ))}
    </ChatList>
  )
}
