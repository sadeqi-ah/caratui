import {
  ChatBubble,
  ChatFile,
  ChatMessage,
  ChatPhoto,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"

// The address of your picture goes here.
const photo = {
  src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 300'%3E%3Cpath fill='%23f3c9a5' d='M0 0h480v300H0z'/%3E%3Ccircle cx='327' cy='120' r='30' fill='%23fff3dc'/%3E%3Cellipse cx='120' cy='300' rx='216' ry='135' fill='%23788caa'/%3E%3Cellipse cx='396' cy='315' rx='228' ry='135' fill='%23546c90'/%3E%3Cellipse cx='264' cy='348' rx='312' ry='120' fill='%23304668'/%3E%3C/svg%3E",
  alt: "Hills in the evening",
  width: 480,
  height: 300,
}

export default function ChatBubbleMediaExample() {
  return (
    <div className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="Sara">
        <ChatBubble>
          <ChatPhoto {...photo} />
          <ChatText time="18:10">The view from the hotel</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me">
        <ChatBubble>
          <ChatPhoto {...photo} time="18:12" status="read" />
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me" joined>
        <ChatBubble>
          <ChatFile
            name="tickets.txt"
            detail="1 KB"
            href="data:,Friday%209:00"
            time="18:15"
            status="sent"
          />
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}
