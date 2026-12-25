"use client"

import * as React from "react"

import {
  PromptInput,
  PromptInputAdd,
  PromptInputField,
  PromptInputSend,
  PromptInputTools,
} from "@/registry/carat/ui/prompt-input"

export default function PromptInputAnsweringExample() {
  const [isAnswering, setAnswering] = React.useState(true)

  return (
    <PromptInput
      className="max-w-sm"
      answering={isAnswering}
      onStop={() => setAnswering(false)}
      onSend={() => setAnswering(true)}
    >
      <PromptInputField placeholder="Ask the next question" />
      <PromptInputTools>
        <PromptInputAdd />
        <PromptInputSend />
      </PromptInputTools>
    </PromptInput>
  )
}
