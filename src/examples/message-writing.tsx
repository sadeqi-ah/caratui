"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import {
  Message,
  MessageBubble,
  MessageList,
  MessageText,
} from "@/registry/carat/ui/message"

const words =
  "You spent $412 on food in December. That is $58 less than in November, mostly because you went to fewer restaurants. Groceries cost a little more, since you bought more for the holidays. If you go on like this, you will have saved about $700 by next summer. Coffee stayed the same, at $45 for the whole month.".split(
    " "
  )

export default function MessageWritingExample() {
  const [count, setCount] = React.useState(0)
  const isWriting = count < words.length

  // In place of a model that sends its words.
  React.useEffect(() => {
    if (!isWriting) return
    const timer = setInterval(() => setCount((count) => count + 1), 80)
    return () => clearInterval(timer)
  }, [isWriting])

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <MessageList
        aria-label="Food in December"
        following={isWriting}
        className="h-52 w-full flex-none"
      >
        <Message from="user">
          <MessageBubble>How much did I spend on food?</MessageBubble>
        </Message>
        <Message from="assistant" writing={isWriting}>
          <MessageText writing={isWriting}>
            {words.slice(0, count).join(" ")}
          </MessageText>
        </Message>
      </MessageList>
      <Button
        size="sm"
        variant="secondary"
        disabled={isWriting}
        onClick={() => setCount(0)}
      >
        Write it again
      </Button>
    </div>
  )
}
