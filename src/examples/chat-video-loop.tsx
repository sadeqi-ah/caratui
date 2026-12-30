import { ChatBubble, ChatMessage } from "@/registry/carat/ui/chat-bubble"
import { ChatVideo } from "@/registry/carat/ui/chat-video"

export default function ChatVideoLoopExample() {
  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="me">
        <ChatBubble>
          <ChatVideo
            variant="loop"
            src="/examples/waves.webm"
            alt="The sun jumps over the waves"
            width={480}
            height={300}
            time="21:42"
            status="read"
          />
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}
