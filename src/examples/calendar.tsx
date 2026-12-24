import { Calendar } from "@/registry/carat/ui/calendar"

export default function CalendarExample() {
  return (
    <Calendar
      className="w-full max-w-80"
      locale="en-GB"
      defaultMonth={new Date(2026, 11, 1)}
    />
  )
}
