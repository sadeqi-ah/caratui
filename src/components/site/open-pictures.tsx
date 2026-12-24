"use client"

// What opens over a page, drawn as if it were open. A real one would take the
// focus, close with the page's keys and hide the rest from screen readers. These
// only borrow its classes, so they follow every change of its look.

import { Copy, Pencil, Share, Trash } from "@/components/example-icons"
import { IconPlaceholder } from "@/components/icon-placeholder"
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
import {
  DialogFooter,
  DialogHeader,
  windowClasses,
  windowTitleClasses,
} from "@/registry/carat/ui/dialog"
import {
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
  highlighted = false,
  destructive = false,
  detail,
  checked,
  children,
}: {
  highlighted?: boolean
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
        highlighted && "bg-[var(--surface-accent,var(--accent))]",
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
      <Row highlighted>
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

export function ContextMenuPicture() {
  return (
    <Menu className="min-w-60">
      <Row highlighted>
        <Copy />
        Copy address
      </Row>
      <Row>
        <Share />
        Share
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
        <Row detail="540" checked={false} highlighted>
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
        <Row checked highlighted>
          Türkiye
        </Row>
      </Menu>
    </>
  )
}

const day = new Date(2026, 11, 18)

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

export function TooltipPicture() {
  return (
    <>
      <div className="relative rounded-[12px] bg-foreground px-3 py-2 text-[13px]/[18px] font-semibold text-background">
        Copy <span className="ps-1 font-medium opacity-60">⌘C</span>
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-x-6 border-t-6 border-x-transparent border-t-foreground" />
      </div>
      <Button size="icon" variant="secondary" aria-label="Copy">
        <Copy />
      </Button>
    </>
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
