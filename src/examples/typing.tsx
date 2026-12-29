import { ChatBubble, ChatMessage } from "@/registry/carat/ui/chat-bubble"
import { TypingDots, TypingText } from "@/registry/carat/ui/typing"

export default function TypingExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <ChatMessage from="them">
        <ChatBubble>
          <TypingDots label="Sara is typing" />
        </ChatBubble>
      </ChatMessage>
      <TypingText>Sara is typing</TypingText>
    </div>
  )
}
