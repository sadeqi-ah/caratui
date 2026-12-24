import { Copy } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"

export default function ButtonSizesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Button size="xs">Max</Button>
      <Button size="sm">Copy</Button>
      <Button>Send</Button>
      <Button size="lg">Continue</Button>
      <Button size="icon" variant="secondary" aria-label="Copy">
        <Copy />
      </Button>
    </div>
  )
}
