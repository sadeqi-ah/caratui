"use client"

import { Pencil, Search } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import {
  Message,
  MessageActions,
  MessageBubble,
  MessageCopy,
  MessageFeedback,
  MessageList,
  MessageRetry,
  MessageText,
} from "@/registry/carat/ui/message"
import { ModelPicker } from "@/registry/carat/ui/model-picker"
import {
  PromptInput,
  PromptInputAdd,
  PromptInputField,
  PromptInputSend,
  PromptInputTools,
} from "@/registry/carat/ui/prompt-input"
import { Suggestion, Suggestions } from "@/registry/carat/ui/suggestions"
import { ToolCall } from "@/registry/carat/ui/tool-call"

const answer = "آذر ۴۱۲ دلار برای غذا خرج کردی. این ۵۸ دلار کمتر از آبان است."

/** A chat in Persian. Show it from right to left. */
export default function ChatPersianScene() {
  return (
    <div lang="fa" className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 px-3 py-3">
        <h1 className="flex-1 truncate ps-1 text-[17px]/5.5 font-bold">
          خرج غذا در آذر
        </h1>
        <Button size="icon-sm" variant="secondary" aria-label="گفتگوی تازه">
          <Pencil />
        </Button>
      </header>
      <MessageList
        aria-label="خرج غذا در آذر"
        endLabel="رفتن به آخرین پیام"
        contentClassName="p-4"
      >
        <Message from="user" label="شما">
          <MessageBubble>آذر چقدر برای غذا خرج کردم؟</MessageBubble>
        </Message>
        <Message from="assistant" label="دستیار">
          <ToolCall
            name="جستجوی پرداخت‌ها"
            detail="۳۸ پرداخت"
            statusLabel="انجام شد"
            icon={<Search />}
          />
          <MessageText>{answer}</MessageText>
          <MessageActions>
            <MessageCopy value={answer} aria-label="کپی" copiedLabel="کپی شد" />
            <MessageFeedback likeLabel="پاسخ خوب" dislikeLabel="پاسخ بد" />
            <MessageRetry aria-label="پاسخ دوباره" />
          </MessageActions>
          <Suggestions aria-label="سؤال بعدی">
            <Suggestion>مقایسه با آبان</Suggestion>
            <Suggestion>تعیین سقف</Suggestion>
          </Suggestions>
        </Message>
      </MessageList>
      <div className="p-3">
        <PromptInput onSend={() => {}}>
          <PromptInputField placeholder="سؤال بعدی را بپرس" />
          <PromptInputTools>
            <PromptInputAdd aria-label="افزودن فایل" />
            <ModelPicker
              aria-label="مدل"
              models={[
                {
                  value: "balanced",
                  label: "متعادل",
                  description: "برای بیشتر کارها",
                },
                {
                  value: "deep",
                  label: "عمیق",
                  description: "بیشتر فکر می‌کند",
                },
              ]}
            />
            <PromptInputSend sendLabel="فرستادن" stopLabel="توقف" />
          </PromptInputTools>
        </PromptInput>
      </div>
    </div>
  )
}
