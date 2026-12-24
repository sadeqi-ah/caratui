"use client"

import * as React from "react"

import {
  Recipient,
  RecipientAddress,
  RecipientContent,
  RecipientInput,
  RecipientList,
  RecipientName,
  RecipientTime,
} from "@/registry/carat/components/recipient"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"

export default function RecipientExample() {
  const [name, setName] = React.useState("")

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <RecipientInput
        aria-label="Recipient"
        placeholder="Address or .ton name"
        value={name}
        onValueChange={setName}
      />
      <RecipientList label="Recent">
        {["maria.ton", "alex.ton"].map((recipient) => (
          <Recipient key={recipient} onClick={() => setName(recipient)}>
            <Avatar aria-hidden>
              <AvatarFallback>{recipient[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <RecipientContent>
              <RecipientName>{recipient}</RecipientName>
              <RecipientAddress>UQBc…x7Qe</RecipientAddress>
            </RecipientContent>
            <RecipientTime>14 Dec</RecipientTime>
          </Recipient>
        ))}
      </RecipientList>
    </div>
  )
}
