"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import { DateTimePicker } from "@/registry/carat/ui/date-time-picker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/carat/ui/field"

const inAnHour = () => new Date(Date.now() + 60 * 60_000)

export default function DateTimePickerMinExample() {
  // The first minute that is still to come, when the page opened.
  const [min] = React.useState(() => new Date())
  const [value, setValue] = React.useState<Date | null>(null)
  const [error, setError] = React.useState<string>()

  return (
    <form
      className="flex w-full max-w-xs flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        // Time goes on while the page is open, so look again.
        setError(
          value && value > new Date()
            ? undefined
            : "Pick a time that is still to come."
        )
      }}
    >
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="send-at">Send at</FieldLabel>
        <DateTimePicker
          id="send-at"
          name="sendAt"
          aria-invalid={error ? true : undefined}
          aria-describedby="send-at-hint"
          min={min}
          minuteStep={5}
          value={value}
          onValueChange={(next) => {
            setValue(next)
            setError(undefined)
          }}
          presets={[{ label: "In an hour", value: inAnHour }]}
        />
        {error ? (
          <FieldError id="send-at-hint">{error}</FieldError>
        ) : (
          <FieldDescription id="send-at-hint">
            It has to be later than now.
          </FieldDescription>
        )}
      </Field>
      <Button type="submit">Schedule</Button>
    </form>
  )
}
