"use client"

import { ModelPicker } from "@/registry/carat/ui/model-picker"
import {
  PromptInput,
  PromptInputAdd,
  PromptInputField,
  PromptInputSend,
  PromptInputTools,
} from "@/registry/carat/ui/prompt-input"

const models = [
  { value: "fast", label: "Fast", description: "Short questions, at once" },
  { value: "balanced", label: "Balanced", description: "Good for most things" },
  {
    value: "deep",
    label: "Deep",
    description: "Thinks longer, up to a minute",
  },
]

export default function PromptInputExample() {
  return (
    <PromptInput className="max-w-sm" onSend={() => {}}>
      <PromptInputField placeholder="Ask about your money" />
      <PromptInputTools>
        <PromptInputAdd />
        <ModelPicker models={models} defaultValue="balanced" />
        <PromptInputSend />
      </PromptInputTools>
    </PromptInput>
  )
}
