import {
  Message,
  MessageActions,
  MessageBubble,
  MessageCopy,
  MessageFeedback,
  MessageRetry,
  MessageText,
} from "@/registry/carat/ui/message"

const answer = "آذر ۴۱۲ دلار برای غذا خرج کردی. این ۵۸ دلار کمتر از آبان است."

export default function MessagePersianExample() {
  return (
    <div dir="rtl" lang="fa" className="flex w-full max-w-sm flex-col gap-6">
      <Message from="user" label="شما">
        <MessageBubble>آذر چقدر برای غذا خرج کردم؟</MessageBubble>
      </Message>
      <Message from="assistant" label="دستیار">
        <MessageText>{answer}</MessageText>
        <MessageActions>
          <MessageCopy value={answer} aria-label="کپی" copiedLabel="کپی شد" />
          <MessageFeedback likeLabel="پاسخ خوب" dislikeLabel="پاسخ بد" />
          <MessageRetry aria-label="پاسخ دوباره" />
        </MessageActions>
      </Message>
    </div>
  )
}
