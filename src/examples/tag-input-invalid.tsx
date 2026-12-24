"use client"

import * as React from "react"

import { Field, FieldError, FieldLabel } from "@/registry/carat/ui/field"
import { TagInput } from "@/registry/carat/ui/tag-input"

const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text)

export default function TagInputInvalidExample() {
  const [people, setPeople] = React.useState(["eva@mail.com", "jon@"])
  const wrong = people.find((person) => !isEmail(person))

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="people">Send to</FieldLabel>
      <TagInput
        id="people"
        inputMode="email"
        value={people}
        onValueChange={setPeople}
        isValid={isEmail}
        aria-invalid={wrong !== undefined}
        aria-describedby="people-error"
        placeholder="Email addresses"
      />
      {wrong && (
        <FieldError id="people-error">
          {wrong} is not an email address.
        </FieldError>
      )}
    </Field>
  )
}
