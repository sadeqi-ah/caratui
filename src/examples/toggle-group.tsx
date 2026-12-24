import { ToggleGroup, ToggleGroupItem } from "@/registry/carat/ui/toggle-group"

export default function ToggleGroupExample() {
  return (
    <ToggleGroup type="multiple" defaultValue={["sent"]} aria-label="Show">
      <ToggleGroupItem value="sent">Sent</ToggleGroupItem>
      <ToggleGroupItem value="received">Received</ToggleGroupItem>
      <ToggleGroupItem value="swapped">Swapped</ToggleGroupItem>
    </ToggleGroup>
  )
}
