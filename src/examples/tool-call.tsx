"use client"

import { ErrorIcon, Search } from "@/components/example-icons"
import { ToolCall, ToolCallData } from "@/registry/carat/ui/tool-call"

export default function ToolCallExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <ToolCall
        name="Search payments"
        detail="Looking at December"
        icon={<Search />}
        status="running"
      />
      <ToolCall
        name="Search payments"
        detail="No connection to the bank"
        icon={<ErrorIcon />}
        status="failed"
        onRetry={() => {}}
      />
      <ToolCall
        name="Search payments"
        detail="38 payments"
        icon={<Search />}
        defaultOpen
      >
        <ToolCallData label="Asked for">
          {'category: "food"\nmonth: "2026-12"'}
        </ToolCallData>
        <ToolCallData label="Came back">38 payments, $412.00</ToolCallData>
      </ToolCall>
    </div>
  )
}
