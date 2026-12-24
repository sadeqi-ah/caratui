import { Badge, BadgeCount } from "@/registry/carat/ui/badge"

export default function BadgeExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Badge>New</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge variant="success">Paid</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="destructive">Failed</Badge>
      <BadgeCount count={128} />
    </div>
  )
}
