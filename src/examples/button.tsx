import { ArrowDown, ArrowUp } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"

export default function ButtonExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button>
        <ArrowUp />
        Send
      </Button>
      <Button variant="secondary">
        <ArrowDown />
        Receive
      </Button>
    </div>
  )
}
