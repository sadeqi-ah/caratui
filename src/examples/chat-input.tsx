"use client"

import * as React from "react"

import { useVoiceRecorder } from "@/registry/carat/lib/use-voice-recorder"
import { ChatInput } from "@/registry/carat/ui/chat-input"

export default function ChatInputExample() {
  const recorder = useVoiceRecorder()
  const [sent, setSent] = React.useState("Nothing sent yet")

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <p className="px-3 text-center text-[13px]/[18px] wrap-anywhere text-muted-foreground">
        {sent}
      </p>
      <ChatInput
        onSend={(text) => setSent(`Sent: ${text}`)}
        onFilesAdd={(files) => setSent(`Added: ${files[0].name}`)}
        recording={recorder.recording}
        onRecordStart={async () => {
          if (!(await recorder.start())) setSent("The microphone is off")
        }}
        onRecordCancel={recorder.cancel}
        onRecordSend={async () => {
          const recording = await recorder.stop()
          if (recording) setSent(`Sent: ${Math.round(recording.duration)} s`)
        }}
      />
    </div>
  )
}
