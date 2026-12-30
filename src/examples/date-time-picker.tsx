"use client"

import { DateTimePicker } from "@/registry/carat/ui/date-time-picker"

/** At nine in the evening, or in the morning. */
const at = (days: number, hour: number) => () => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, 0, 0, 0)
  return date
}

export default function DateTimePickerExample() {
  return (
    <div className="w-full max-w-xs">
      <DateTimePicker
        aria-label="Day and time"
        locale="en-GB"
        presets={[
          { label: "Now", value: () => new Date() },
          { label: "Tonight", value: at(0, 21) },
          { label: "Tomorrow", value: at(1, 9) },
        ]}
      />
    </div>
  )
}
