import { Copy } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
} from "@/registry/carat/ui/tooltip"

export default function TooltipExample() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="icon" variant="secondary" aria-label="Copy">
            <Copy />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Copy <TooltipShortcut>⌘C</TooltipShortcut>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
