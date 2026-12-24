import { Field, FieldDescription, FieldLabel } from "@/registry/carat/ui/field"
import { TagInput } from "@/registry/carat/ui/tag-input"

const topics = [
  "design",
  "wallets",
  "persian",
  "telegram",
  "payments",
  "payouts",
  "security",
]

export default function TagInputExample() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="topics">Topics</FieldLabel>
      <TagInput
        id="topics"
        aria-describedby="topics-hint"
        defaultValue={["design", "wallets", "persian"]}
        suggestions={topics}
        placeholder="Add a topic"
      />
      <FieldDescription id="topics-hint">
        Enter or a comma ends each of them.
      </FieldDescription>
    </Field>
  )
}
