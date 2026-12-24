import { Copy, Pencil } from "@/components/example-icons"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import { ButtonGroup } from "@/registry/carat/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"

export default function ButtonGroupSplitExample() {
  return (
    <ButtonGroup aria-label="New invoice">
      <Button>Create invoice</Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" aria-label="More ways">
            <IconPlaceholder
              hugeicons="ArrowDown01Icon"
              lucide="ChevronDownIcon"
              tabler="IconChevronDown"
              phosphor="CaretDownIcon"
              remixicon="RiArrowDownSLine"
              aria-hidden
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <Pencil />
            Start with a draft
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy />
            Copy the last one
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
