import {
  AlertDialogPicture,
  ComboboxPicture,
  DatePickerPicture,
  DateTimePickerPicture,
  DialogPicture,
  MenuPicture,
  ModelPickerPicture,
  PopoverPicture,
  SelectPicture,
  SheetPicture,
  ToastPicture,
} from "@/components/site/open-pictures"

const pictures: Record<string, React.FC> = {
  "alert-dialog": AlertDialogPicture,
  combobox: ComboboxPicture,
  "date-picker": DatePickerPicture,
  "date-time-picker": DateTimePickerPicture,
  dialog: DialogPicture,
  "dropdown-menu": MenuPicture,
  "model-picker": ModelPickerPicture,
  popover: PopoverPicture,
  select: SelectPicture,
  sheet: SheetPicture,
  sonner: ToastPicture,
}

/** Parts that show nothing but a button until it is pressed. */
export const openPictures = Object.keys(pictures)

export function OpenPicture({ name }: { name: string }) {
  const Picture = pictures[name]
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-2">
      <Picture />
    </div>
  )
}
