import { ColorPicker } from "@/registry/carat/ui/color-picker"

export default function ColorPickerExample() {
  return (
    <ColorPicker
      aria-label="Color of the brand"
      defaultValue="#1D95E7"
      swatches={["#1D95E7", "#6E4FE0", "#E0609A", "#C9780A", "#12A07A"]}
      className="max-w-80"
    />
  )
}
