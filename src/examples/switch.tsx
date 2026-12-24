import { Field, FieldLabel } from "@/registry/carat/ui/field"
import { Switch } from "@/registry/carat/ui/switch"

export default function SwitchExample() {
  return (
    <Field orientation="horizontal" className="w-fit">
      <FieldLabel htmlFor="alerts">Tell me when money arrives</FieldLabel>
      <Switch id="alerts" defaultChecked />
    </Field>
  )
}
