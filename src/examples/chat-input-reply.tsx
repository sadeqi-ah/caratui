"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import { ChatInput, ChatInputReply } from "@/registry/carat/ui/chat-input"

export default function ChatInputReplyExample() {
  const [type, setType] = React.useState<"reply" | "edit" | null>("reply")
  const [text, setText] = React.useState("")
  const open = (type: "reply" | "edit") => {
    setType(type)
    setText(type === "edit" ? "Great, thank yuo" : "")
  }
  const close = () => {
    setType(null)
    setText("")
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex justify-center gap-2">
        <Button size="sm" variant="soft" onClick={() => open("reply")}>
          Reply
        </Button>
        <Button size="sm" variant="soft" onClick={() => open("edit")}>
          Edit
        </Button>
      </div>
      <ChatInput
        value={text}
        onValueChange={setText}
        editing={type === "edit"}
        onSend={close}
      >
        <ChatInputReply
          open={type !== null}
          type={type ?? undefined}
          title={type === "edit" ? "Edit message" : "Sara"}
          text={
            type === "edit"
              ? "Great, thank yuo"
              : "Which place do you like more?"
          }
          onClose={close}
        />
      </ChatInput>
    </div>
  )
}
