import { Copy, More, Share } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import { ButtonGroup } from "@/registry/carat/ui/button-group"

export default function ButtonGroupExample() {
  return (
    <ButtonGroup aria-label="Address">
      <Button size="sm" variant="secondary">
        <Copy />
        Copy
      </Button>
      <Button size="sm" variant="secondary">
        <Share />
        Share
      </Button>
      <Button size="icon-sm" variant="secondary" aria-label="More">
        <More />
      </Button>
    </ButtonGroup>
  )
}
