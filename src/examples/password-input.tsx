"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/registry/carat/ui/field"
import {
  PasswordInput,
  PasswordRule,
  PasswordRules,
  PasswordStrength,
} from "@/registry/carat/ui/password-input"

const words = [undefined, "Weak", "Could be better", "Strong", "Very strong"]

export default function PasswordInputExample() {
  const [password, setPassword] = React.useState("river-Lamp")
  const rules = [
    { text: "12 letters or more", isMet: password.length >= 12 },
    { text: "A number", isMet: /\d/.test(password) },
    {
      text: "Small and capital letters",
      isMet: /[a-z].*[A-Z]|[A-Z].*[a-z]/.test(password),
    },
  ]
  const met = rules.filter(({ isMet }) => isMet).length
  const strength = (
    password ? Math.max(1, met + (password.length >= 16 ? 1 : 0)) : 0
  ) as 0 | 1 | 2 | 3 | 4

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="new-password">New password</FieldLabel>
        <PasswordInput
          id="new-password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <PasswordStrength value={strength} label={words[strength]} />
      </Field>
      <PasswordRules>
        {rules.map(({ text, isMet }) => (
          <PasswordRule key={text} isMet={isMet}>
            {text}
          </PasswordRule>
        ))}
      </PasswordRules>
    </div>
  )
}
