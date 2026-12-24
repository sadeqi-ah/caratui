import { Checkbox } from "@/registry/carat/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/registry/carat/ui/field"

export default function CheckboxExample() {
  return (
    <Field orientation="horizontal" className="w-fit">
      <Checkbox id="saved" defaultChecked aria-describedby="saved-hint" />
      <FieldContent>
        <FieldLabel htmlFor="saved">I wrote down my secret phrase</FieldLabel>
        <FieldDescription id="saved-hint">
          Nobody can restore it.
        </FieldDescription>
      </FieldContent>
    </Field>
  )
}
