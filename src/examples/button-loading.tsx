import { Button } from "@/registry/carat/ui/button"

export default function ButtonLoadingExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button loading>Sending</Button>
      <Button variant="secondary" loading>
        Loading
      </Button>
      <Button disabled>Send</Button>
      <Button variant="secondary" disabled>
        Receive
      </Button>
    </div>
  )
}
