import { Wallet } from "@/components/example-icons"
import { Button } from "@/registry/carat/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/carat/ui/empty"

export default function EmptyExample() {
  return (
    <Empty>
      <EmptyMedia>
        <Wallet />
      </EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>No tokens yet</EmptyTitle>
        <EmptyDescription>What you receive will be here.</EmptyDescription>
      </EmptyHeader>
      <Button size="sm">Receive</Button>
    </Empty>
  )
}
