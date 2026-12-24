import { CodeInput } from "@/registry/carat/ui/code-input"
import { Field, FieldLabel } from "@/registry/carat/ui/field"

const digits = "۰۱۲۳۴۵۶۷۸۹"

export default function CodeInputPersianExample() {
  return (
    <Field dir="rtl" lang="fa" className="w-fit max-w-full">
      <FieldLabel htmlFor="code-fa">کد یک‌بارمصرف</FieldLabel>
      <CodeInput
        id="code-fa"
        defaultValue="481"
        formatCharacter={(digit) => digits[Number(digit)]}
      />
    </Field>
  )
}
