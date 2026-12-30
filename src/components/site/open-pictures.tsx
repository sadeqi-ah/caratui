"use client"

// What opens over a page, drawn as if it were open. A real one would take the
// focus, close with the page's keys and hide the rest from screen readers. These
// only borrow its classes, so they follow every change of its look.

import { Copy, Pencil, Trash } from "@/components/example-icons"
import { IconPlaceholder } from "@/components/icon-placeholder"
import ModelPickerExample from "@/examples/model-picker"
import SelectExample from "@/examples/select"
import { cn } from "@/lib/utils"
import {
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/registry/carat/ui/alert-dialog"
import { Button } from "@/registry/carat/ui/button"
import { Calendar } from "@/registry/carat/ui/calendar"
import { Combobox } from "@/registry/carat/ui/combobox"
import { DatePicker } from "@/registry/carat/ui/date-picker"
import { DateTimePicker } from "@/registry/carat/ui/date-time-picker"
import {
  DialogFooter,
  DialogHeader,
  windowClasses,
  windowTitleClasses,
} from "@/registry/carat/ui/dialog"
import {
  DropdownMenuDescription,
  MenuCheck,
  menuCheckClasses,
  menuDetailClasses,
  menuItemClasses,
  menuWindowClasses,
} from "@/registry/carat/ui/dropdown-menu"
import {
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  popoverColors,
} from "@/registry/carat/ui/popover"

const dialogClasses = cn(
  windowClasses,
  "rounded-[24px] shadow-[0_8px_32px_rgb(0_0_0/0.08)]"
)

export function DialogPicture() {
  return (
    <div className={dialogClasses}>
      <DialogHeader>
        <p className={windowTitleClasses}>Send 25 GRAM?</p>
        <p className="text-xs/4 font-semibold text-muted-foreground">
          To maria.ton. It arrives in a few seconds.
        </p>
      </DialogHeader>
      <DialogFooter>
        <Button variant="secondary">Cancel</Button>
        <Button>Send</Button>
      </DialogFooter>
    </div>
  )
}

export function AlertDialogPicture() {
  return (
    <div className={cn(dialogClasses, "gap-5 p-4 pt-6")}>
      <AlertDialogHeader>
        <p className={windowTitleClasses}>Remove this wallet?</p>
        <p className="text-[15px]/5 font-medium text-balance text-muted-foreground">
          Without the secret phrase you cannot open it again.
        </p>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <Button variant="secondary">Keep it</Button>
        <Button variant="destructive">Remove</Button>
      </AlertDialogFooter>
    </div>
  )
}

function Menu({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(menuWindowClasses, "relative min-w-55 p-1.5", className)}
      {...props}
    />
  )
}

function Row({
  destructive = false,
  detail,
  checked,
  children,
}: {
  destructive?: boolean
  detail?: string
  /** Leave it out where nothing can be picked. */
  checked?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        menuItemClasses,
        destructive &&
          "text-[color:var(--danger,var(--destructive))] [&>svg]:text-current!"
      )}
    >
      {children}
      {detail && (
        <span
          data-slot="picture-detail"
          className={cn(menuDetailClasses, "tabular-nums")}
        >
          {detail}
        </span>
      )}
      {checked !== undefined && (
        <span className={menuCheckClasses}>{checked && <MenuCheck />}</span>
      )}
    </div>
  )
}

export function MenuPicture() {
  return (
    <Menu>
      <Row>
        <Copy />
        Copy address
      </Row>
      <Row>
        <Pencil />
        Rename
      </Row>
      <Row destructive>
        <Trash />
        Remove
      </Row>
    </Menu>
  )
}

export function SelectPicture() {
  return (
    <>
      <SelectExample />
      <Menu className="w-full">
        <Row detail="1,204.5" checked>
          Gram
        </Row>
        <Row detail="540" checked={false}>
          Tether
        </Row>
        <Row detail="12,000" checked={false}>
          Notcoin
        </Row>
      </Menu>
    </>
  )
}

export function ComboboxPicture() {
  return (
    <>
      <div className="w-full">
        <Combobox
          aria-label="Country"
          options={[{ value: "tr", label: "Türkiye" }]}
          defaultValue="tr"
        />
      </div>
      <Menu className="w-full">
        <Row checked={false}>Germany</Row>
        <Row checked={false}>Iran</Row>
        <Row checked>
          Türkiye
        </Row>
      </Menu>
    </>
  )
}

const day = new Date(2026, 11, 18)
const evening = new Date(2026, 11, 18, 18, 30)

export function DatePickerPicture() {
  return (
    <>
      <div className="w-full">
        <DatePicker aria-label="Day" locale="en-GB" defaultValue={day} />
      </div>
      <div className={cn(menuWindowClasses, popoverColors, "w-full p-3")}>
        <Calendar locale="en-GB" defaultValue={day} />
      </div>
    </>
  )
}

export function DateTimePickerPicture() {
  const box =
    "flex h-11 w-16 items-center justify-center rounded-[14px] bg-[var(--field,var(--muted))]"
  return (
    <>
      <div className="w-full">
        <DateTimePicker
          aria-label="Day and time"
          locale="en-GB"
          defaultValue={evening}
        />
      </div>
      <div className={cn(menuWindowClasses, popoverColors, "w-full p-3")}>
        <Calendar locale="en-GB" defaultValue={evening} />
        <div className="mt-2 flex items-center gap-1.5 border-t border-border ps-2 pt-3 text-xl/7 font-extrabold">
          <span className="me-auto text-[15px]/5 font-bold">Time</span>
          <span className={box}>18</span>
          <span className="text-muted-foreground">:</span>
          <span className={box}>30</span>
        </div>
      </div>
    </>
  )
}

export function PopoverPicture() {
  return (
    <>
      <Button variant="secondary">What is a network fee?</Button>
      <div className={cn(menuWindowClasses, popoverColors, "w-70 p-4")}>
        <PopoverHeader>
          <PopoverTitle>Network fee</PopoverTitle>
          <PopoverDescription>
            It goes to the computers that keep TON running, not to us.
          </PopoverDescription>
        </PopoverHeader>
      </div>
    </>
  )
}

export function SheetPicture() {
  return (
    <div className="flex h-52 w-full justify-end rounded-[24px] bg-accent p-2">
      <div className="flex w-44 flex-col rounded-[20px] bg-popover p-4 text-popover-foreground shadow-[0_8px_32px_rgb(0_0_0/0.08)]">
        <p className="text-[13px]/[18px] font-bold">Payment</p>
        <p className="mt-3 text-xl/6 font-extrabold">540 USDT</p>
        <p className="text-xs/4 font-medium text-muted-foreground">
          Received on 12 December
        </p>
        <Button size="sm" className="mt-auto">
          Send receipt
        </Button>
      </div>
    </div>
  )
}

export function ToastPicture() {
  return (
    <div className="flex min-h-13 items-center gap-3 rounded-[24px] bg-popover py-2.5 ps-4 pe-2.5 text-popover-foreground shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12))]">
      <IconPlaceholder
        hugeicons="CheckmarkCircle02Icon"
        lucide="CircleCheckIcon"
        tabler="IconCircleCheck"
        phosphor="CheckCircleIcon"
        remixicon="RiCheckboxCircleLine"
        className="size-5 text-success"
      />
      <span className="text-[15px]/5 font-semibold">Contact deleted</span>
      <Button size="sm" variant="soft">
        Undo
      </Button>
    </div>
  )
}

export function ModelPickerPicture() {
  return (
    <>
      <ModelPickerExample />
      <div className={cn(menuWindowClasses, "w-72 p-1.5")}>
        {[
          ["Balanced", "Good for most things"],
          ["Deep", "Thinks longer, up to a minute"],
        ].map(([name, text], index) => (
          <div key={name} className={cn(menuItemClasses)}>
            <span className="flex min-w-0 flex-col">
              {name}
              <DropdownMenuDescription>{text}</DropdownMenuDescription>
            </span>
            <span className={menuCheckClasses}>
              {index === 0 && <MenuCheck />}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}
