import {
  AlertDialogPicture,
  ComboboxPicture,
  ContextMenuPicture,
  DatePickerPicture,
  DialogPicture,
  HoverCardPicture,
  MenuPicture,
  ModelPickerPicture,
  PopoverPicture,
  SelectPicture,
  SheetPicture,
  ToastPicture,
  TooltipPicture,
} from "@/components/site/open-pictures"

const pictures: Record<string, React.FC> = {
  "alert-dialog": AlertDialogPicture,
  combobox: ComboboxPicture,
  "context-menu": ContextMenuPicture,
  "date-picker": DatePickerPicture,
  dialog: DialogPicture,
  "dropdown-menu": MenuPicture,
  "hover-card": HoverCardPicture,
  "model-picker": ModelPickerPicture,
  popover: PopoverPicture,
  select: SelectPicture,
  sheet: SheetPicture,
  sonner: ToastPicture,
  tooltip: TooltipPicture,
}

/** Parts that show nothing but a button until they are opened. */
export const openPictures = Object.keys(pictures)

export function OpenPicture({ name }: { name: string }) {
  const Picture = pictures[name]
  return (
    <div className="flex w-80 shrink-0 flex-col items-center gap-2 py-5 [zoom:0.8]">
      <Picture />
    </div>
  )
}
