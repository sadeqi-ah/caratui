import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/carat/ui/hover-card"

export default function HoverCardExample() {
  return (
    <p className="text-base/6 font-medium">
      Paid to{" "}
      <HoverCard>
        <HoverCardTrigger
          href="#nova-shop"
          className="rounded-sm font-bold text-link underline underline-offset-2 outline-offset-2 outline-ring focus-visible:outline-2"
        >
          Nova Shop
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex items-center gap-3">
            <Avatar aria-hidden>
              <AvatarFallback>N</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base/5 font-semibold">Nova Shop</p>
              <p className="truncate text-[13px]/[18px] font-medium text-muted-foreground">
                nova.ton, since 2024
              </p>
            </div>
            <Button size="sm" variant="soft">
              Follow
            </Button>
          </div>
          <p className="text-[15px]/5 font-medium">
            Coffee, filters and small things for the kitchen.
          </p>
        </HoverCardContent>
      </HoverCard>{" "}
      on 12 December
    </p>
  )
}
