"use client"

import * as React from "react"

import { ArrowUp } from "@/components/example-icons"
import {
  Approval,
  ApprovalActions,
  ApprovalDetail,
  ApprovalDetails,
  ApprovalHeader,
  ApprovalResult,
} from "@/registry/carat/ui/approval"
import { Button } from "@/registry/carat/ui/button"

export default function ApprovalExample() {
  const [allowed, setAllowed] = React.useState<boolean | null>(null)

  if (allowed !== null)
    return (
      <ApprovalResult allowed={allowed}>
        {allowed ? "You allowed it" : "You said no. Nothing was sent."}
      </ApprovalResult>
    )

  return (
    <Approval className="max-w-sm">
      <ApprovalHeader
        icon={<ArrowUp />}
        description="The assistant asks you first"
      >
        Send 25 USDT?
      </ApprovalHeader>
      <ApprovalDetails>
        <ApprovalDetail label="To">sara.ton</ApprovalDetail>
        <ApprovalDetail label="Fee">0.05 GRAM</ApprovalDetail>
        <ApprovalDetail label="For">Dinner on Friday</ApprovalDetail>
      </ApprovalDetails>
      <ApprovalActions>
        <Button variant="secondary" onClick={() => setAllowed(false)}>
          No
        </Button>
        <Button onClick={() => setAllowed(true)}>Send</Button>
      </ApprovalActions>
    </Approval>
  )
}
