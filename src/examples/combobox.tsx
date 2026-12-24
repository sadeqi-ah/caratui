import { Combobox } from "@/registry/carat/ui/combobox"

const countries = [
  { value: "de", label: "Germany", keywords: ["Deutschland"] },
  { value: "ir", label: "Iran" },
  { value: "tr", label: "Türkiye", keywords: ["Turkey"] },
  { value: "ae", label: "United Arab Emirates", keywords: ["UAE", "Dubai"] },
]

export default function ComboboxExample() {
  return (
    <div className="w-full max-w-xs">
      <Combobox
        aria-label="Country"
        placeholder="Country"
        options={countries}
      />
    </div>
  )
}
