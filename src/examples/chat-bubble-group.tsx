import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import {
  ChatBubble,
  ChatMessage,
  ChatName,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { TypingDots } from "@/registry/carat/ui/typing"

export default function ChatBubbleGroupExample() {
  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Nima" avatar={null}>
        <ChatBubble>
          <ChatName className="text-success">Nima</ChatName>
          <ChatText time="12:20">I booked the train</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage
        from="them"
        label="Nima"
        joined
        avatar={<Picture letter="N" />}
      >
        <ChatBubble>
          <ChatText time="12:20">We leave on Friday at nine</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me">
        <ChatBubble>
          <ChatText time="12:25" status="read">
            Fine with me
          </ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="them" avatar={<Picture letter="M" />}>
        <ChatBubble>
          <TypingDots label="Mina is typing" />
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}

function Picture({ letter }: { letter: string }) {
  return (
    <Avatar size="sm">
      <AvatarFallback aria-hidden>{letter}</AvatarFallback>
    </Avatar>
  )
}
