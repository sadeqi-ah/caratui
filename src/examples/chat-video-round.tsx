import { ChatMessage } from "@/registry/carat/ui/chat-bubble"
import { ChatVideo } from "@/registry/carat/ui/chat-video"

export default function ChatVideoRoundExample() {
  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <ChatVideo
          variant="round"
          src="/examples/hello.webm"
          poster="/examples/hello.jpg"
          alt="Good evening from Sara"
          duration={8}
          time="21:40"
        />
      </ChatMessage>
    </div>
  )
}
