import { Search } from "@/components/example-icons"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"

export default function InputGroupExample() {
  return (
    <InputGroup className="max-w-xs">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput aria-label="Search" placeholder="Search tokens" />
    </InputGroup>
  )
}
