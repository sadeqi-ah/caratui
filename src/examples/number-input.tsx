import { Field, FieldLabel } from "@/registry/carat/ui/field"
import { NumberInput } from "@/registry/carat/ui/number-input"

export default function NumberInputExample() {
  return (
    <Field className="w-fit">
      <FieldLabel htmlFor="guests">Guests</FieldLabel>
      <NumberInput id="guests" defaultValue={2} min={1} max={12} />
    </Field>
  )
}
