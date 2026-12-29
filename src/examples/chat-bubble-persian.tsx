import {
  ChatBubble,
  ChatMessage,
  ChatQuote,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"

export default function ChatBubblePersianExample() {
  return (
    <div dir="rtl" lang="fa" className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="سارا">
        <ChatBubble>
          <ChatText time="۱۲:۳۶">سلام! قرار امشب سر جاشه؟</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="them" label="سارا" joined>
        <ChatBubble>
          <ChatText time="۱۲:۳۶">
            من ساعت هفت می‌رسم، اگه کار داشتی یه کم دیرتر هم می‌شه
          </ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me" label="شما">
        <ChatBubble>
          <ChatQuote name="سارا">من ساعت هفت می‌رسم</ChatQuote>
          <ChatText time="۱۲:۳۸" status="read">
            هفت عالیه
          </ChatText>
        </ChatBubble>
      </ChatMessage>
    </div>
  )
}
