"use client"

import {
  Message,
  MessageError,
  MessageNote,
  MessageStatus,
  MessageText,
} from "@/registry/carat/ui/message"

export default function MessageStatesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <Message from="assistant" writing>
        <MessageStatus>Looking at your payments</MessageStatus>
      </Message>
      <Message from="assistant">
        <MessageText>You spent $412 on food in</MessageText>
        <MessageNote>You stopped this answer.</MessageNote>
      </Message>
      <Message from="assistant">
        <MessageError onRetry={() => {}}>
          The answer did not arrive.
        </MessageError>
      </Message>
    </div>
  )
}
