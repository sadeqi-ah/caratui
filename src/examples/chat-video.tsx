import {
  ChatBubble,
  ChatMessage,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { ChatVideo } from "@/registry/carat/ui/chat-video"

// The address of your video goes here.
const video = {
  src: "/examples/hills.webm",
  poster: "/examples/hills.jpg",
  alt: "The sun goes over the hills",
  width: 640,
  height: 420,
  duration: 8,
  size: "68 KB",
}

export default function ChatVideoExample() {
  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          <ChatVideo {...video} />
          <ChatText time="18:10">From the hotel this morning</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me">
        <ChatBubble>
          <ChatVideo {...video} time="18:12" status="read" />
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}
