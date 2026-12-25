"use client"

import * as React from "react"

import {
  PromptInput,
  PromptInputAdd,
  PromptInputField,
  PromptInputFile,
  PromptInputFiles,
  PromptInputSend,
  PromptInputTools,
} from "@/registry/carat/ui/prompt-input"

export default function PromptInputFilesExample() {
  const [names, setNames] = React.useState(["receipt.pdf"])

  return (
    <PromptInput
      className="max-w-sm"
      defaultValue="Is this one already paid?"
      accept="image/*,.pdf"
      hasFiles={names.length > 0}
      onFilesAdd={(files) =>
        setNames((names) => [...names, ...files.map(({ name }) => name)])
      }
      onSend={() => setNames([])}
    >
      {names.length > 0 && (
        <PromptInputFiles>
          {names.map((name, index) => (
            <PromptInputFile
              key={index}
              name={name}
              onRemove={() =>
                setNames((names) => names.filter((_, other) => other !== index))
              }
            />
          ))}
        </PromptInputFiles>
      )}
      <PromptInputField placeholder="Ask about your files" />
      <PromptInputTools>
        <PromptInputAdd />
        <PromptInputSend />
      </PromptInputTools>
    </PromptInput>
  )
}
