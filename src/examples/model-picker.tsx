import { ModelPicker } from "@/registry/carat/ui/model-picker"

const models = [
  { value: "fast", label: "Fast", description: "Short questions, at once" },
  { value: "balanced", label: "Balanced", description: "Good for most things" },
  {
    value: "deep",
    label: "Deep",
    description: "Thinks longer, up to a minute",
  },
]

export default function ModelPickerExample() {
  return <ModelPicker models={models} defaultValue="balanced" />
}
