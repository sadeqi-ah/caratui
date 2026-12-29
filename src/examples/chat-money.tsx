"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import { ChatBubble, ChatMessage } from "@/registry/carat/ui/chat-bubble"
import { ChatMoney, ChatMoneyActions } from "@/registry/carat/ui/chat-money"

export default function ChatMoneyExample() {
  const [answer, setAnswer] = React.useState<string>()

  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Nima">
        <ChatBubble>
          <ChatMoney
            type="received"
            amount="25 USDT"
            note="For dinner"
            time="19:02"
          />
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me">
        <ChatBubble>
          <ChatMoney
            type="sent"
            amount="8 USDT"
            note="Coffee"
            time="19:10"
            status="read"
          />
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="them" label="Nima">
        <ChatBubble>
          <ChatMoney
            type="request"
            amount="12.50 USDT"
            note={answer ?? "For the taxi"}
            time="19:20"
          >
            <ChatMoneyActions open={!answer}>
              <Button
                variant="secondary"
                className="h-10 px-4 text-[15px]"
                onClick={() => setAnswer("You declined")}
              >
                Decline
              </Button>
              <Button
                className="h-10 px-4 text-[15px]"
                onClick={() => setAnswer("You paid")}
              >
                Pay
              </Button>
            </ChatMoneyActions>
          </ChatMoney>
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}
