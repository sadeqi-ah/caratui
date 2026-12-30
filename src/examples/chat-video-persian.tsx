"use client"

import {
  ChatBubble,
  ChatMessage,
  ChatText,
} from "@/registry/carat/ui/chat-bubble"
import { ChatVideo } from "@/registry/carat/ui/chat-video"

const digits = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 })
const formatTime = (seconds: number) =>
  `${digits.format(Math.floor(seconds / 60))}:${digits.format(Math.round(seconds) % 60)}`

const labels = {
  play: "پخش",
  pause: "توقف",
  open: "باز کردن",
  loading: "در حال بارگذاری",
  failed: "این ویدئو باز نشد",
  retry: "دوباره",
}

export default function ChatVideoPersianExample() {
  return (
    <div dir="rtl" lang="fa" className="flex w-full max-w-sm flex-col">
      <ChatMessage from="them" label="سارا">
        <ChatBubble>
          <ChatVideo
            src="/examples/hills.webm"
            poster="/examples/hills.jpg"
            alt="خورشید روی تپه‌ها"
            width={640}
            height={420}
            duration={8}
            size="۶۸ کیلوبایت"
            formatTime={formatTime}
            labels={labels}
          />
          <ChatText time="۱۸:۱۰">امروز صبح از هتل</ChatText>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage from="me" label="شما">
        <ChatVideo
          variant="round"
          src="/examples/hello.webm"
          poster="/examples/hello.jpg"
          alt="عصر بخیر"
          duration={8}
          time="۱۸:۱۲"
          status="read"
          formatTime={formatTime}
          labels={labels}
        />
      </ChatMessage>
    </div>
  )
}
