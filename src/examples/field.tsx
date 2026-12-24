import { Field, FieldDescription, FieldLabel } from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"

export default function FieldExample() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="contact">Name</FieldLabel>
      <Input id="contact" placeholder="Maria" aria-describedby="contact-hint" />
      <FieldDescription id="contact-hint">
        Only you can see it.
      </FieldDescription>
    </Field>
  )
}
