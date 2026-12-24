import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "@/registry/carat/ui/resizable"

export default function ResizableExample() {
  return (
    <Resizable
      defaultSize={36}
      className="h-40 w-full max-w-lg text-[15px]/5 font-medium text-muted-foreground"
    >
      <ResizablePanel className="flex flex-col gap-2 rounded-[20px] bg-accent p-4">
        <p className="font-semibold text-foreground">Files</p>
        <p>Invoices</p>
        <p>Pictures</p>
      </ResizablePanel>
      <ResizableHandle aria-label="Size of the files" />
      <ResizablePanel className="flex flex-col gap-2 rounded-[20px] bg-accent p-4">
        <p className="font-semibold text-foreground">december.pdf</p>
        <p>Two pages, 840 KB</p>
      </ResizablePanel>
    </Resizable>
  )
}
