"use client"

import { DateTimePicker } from "@/registry/carat/ui/date-time-picker"
import { Field, FieldLabel } from "@/registry/carat/ui/field"

const at = (days: number, hour: number) => () => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, 0, 0, 0)
  return date
}

export default function DateTimePickerPersianExample() {
  return (
    <div dir="rtl" lang="fa" className="w-full max-w-xs">
      <Field>
        <FieldLabel htmlFor="persian-time">زمان ارسال</FieldLabel>
        <DateTimePicker
          id="persian-time"
          locale="fa-IR"
          placeholder="روز و ساعت را انتخاب کنید"
          timeZoneLabel="به وقت تهران"
          presets={[
            { label: "الان", value: () => new Date() },
            { label: "امشب", value: at(0, 21) },
            { label: "فردا", value: at(1, 9) },
          ]}
          labels={{
            time: "ساعت",
            hour: "ساعت",
            minute: "دقیقه",
            period: "نیمه روز",
            clear: "پاک کردن",
            done: "تایید",
            previousMonth: "ماه قبل",
            nextMonth: "ماه بعد",
            tooEarly: "زودتر از حد مجاز",
            tooLate: "دیرتر از حد مجاز",
            skipped: "این ساعت وجود ندارد",
            notAllowed: "مجاز نیست",
          }}
        />
      </Field>
    </div>
  )
}
