import { ArrowUp, Bell, Settings, Swap } from "@/components/example-icons"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/registry/carat/ui/command"

export default function CommandExample() {
  return (
    <Command className="w-full max-w-sm shadow-[0_0_20px_var(--popover-shadow)]">
      <CommandInput
        aria-label="Search"
        placeholder="Search or type a command"
      />
      <CommandList>
        <CommandGroup heading="Actions">
          <CommandItem value="Send">
            <ArrowUp />
            Send
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
          <CommandItem value="Swap" keywords={["exchange"]}>
            <Swap />
            Swap
            <CommandShortcut>⌘E</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Go to">
          <CommandItem value="Activity">
            <Bell />
            Activity
          </CommandItem>
          <CommandItem value="Settings">
            <Settings />
            Settings
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandEmpty>Nothing found</CommandEmpty>
    </Command>
  )
}
