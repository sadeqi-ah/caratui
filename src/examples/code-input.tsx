"use client"

import * as React from "react"

import { CodeInput } from "@/registry/carat/ui/code-input"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/carat/ui/field"

export default function CodeInputExample() {
  const [status, setStatus] = React.useState<"typing" | "right" | "wrong">(
    "typing"
  )

  return (
    <Field className="w-fit max-w-full">
      <FieldLabel htmlFor="code">Code from your email</FieldLabel>
      <CodeInput
        id="code"
        aria-invalid={status === "wrong"}
        aria-describedby="code-hint"
        onValueChange={() => setStatus("typing")}
        onComplete={(code) => setStatus(code === "481920" ? "right" : "wrong")}
      />
      {status === "wrong" ? (
        <FieldError id="code-hint">
          This code is not right. Try again.
        </FieldError>
      ) : (
        <FieldDescription id="code-hint" role="status">
          {status === "right" ? "That is the one." : "Try 481920."}
        </FieldDescription>
      )}
    </Field>
  )
}
