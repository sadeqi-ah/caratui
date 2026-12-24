import { Button } from "@/registry/carat/ui/button"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/carat/ui/sheet"

const details = [
  ["From", "Sara Lind"],
  ["Network", "TON"],
  ["Fee", "0.05 GRAM"],
]

export default function SheetExample() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary">Show payment</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Payment</SheetTitle>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-6">
          <div>
            <p className="text-[30px]/[38px] font-extrabold">540 USDT</p>
            <SheetDescription>Received on 12 December</SheetDescription>
          </div>
          <dl className="flex flex-col gap-3 text-base/5 font-medium">
            {details.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </SheetBody>
        <SheetFooter>
          <Button>Send receipt</Button>
          <SheetClose asChild>
            <Button variant="secondary">Close</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
