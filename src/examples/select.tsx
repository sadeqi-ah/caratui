import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/carat/ui/select"

export default function SelectExample() {
  return (
    <Select defaultValue="gram">
      <SelectTrigger aria-label="Token" className="w-full max-w-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="gram" detail="1,204.5">
          Gram
        </SelectItem>
        <SelectItem value="usdt" detail="540">
          Tether
        </SelectItem>
        <SelectItem value="not" detail="12,000">
          Notcoin
        </SelectItem>
      </SelectContent>
    </Select>
  )
}
