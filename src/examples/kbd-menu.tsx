import { Copy, Pencil, Trash } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import { Kbd, KbdGroup } from "@/registry/carat/ui/kbd"

export default function KbdMenuExample() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Wallet</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-64">
        <DropdownMenuItem>
          <Pencil />
          Rename
          <DropdownMenuShortcut className="flex">
            <Kbd size="sm">F2</Kbd>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy />
          Copy address
          <DropdownMenuShortcut className="flex">
            <KbdGroup>
              <Kbd size="sm">⌘</Kbd>
              <Kbd size="sm">C</Kbd>
            </KbdGroup>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash />
          Remove
          <DropdownMenuShortcut className="flex">
            <Kbd size="sm">⌫</Kbd>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
