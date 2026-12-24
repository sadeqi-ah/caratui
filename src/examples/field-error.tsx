import { Field, FieldError, FieldLabel } from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"

export default function FieldErrorExample() {
  return (
    <Field className="w-full max-w-xs" data-invalid>
      <FieldLabel htmlFor="address">Address</FieldLabel>
      <Input
        id="address"
        defaultValue="UQAb"
        aria-invalid
        aria-describedby="address-error"
      />
      <FieldError id="address-error">
        An address has 48 letters and digits.
      </FieldError>
    </Field>
  )
}
