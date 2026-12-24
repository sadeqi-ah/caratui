import { toast } from "sonner"

import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import { Toaster } from "@/registry/carat/ui/sonner"

const undo = { label: "Undo", onClick: () => {} }

// toasterId picks the toaster of the mode. An app has one, and needs no id.
const examples: Record<string, (toasterId: string) => void> = {
  Message: (toasterId) => toast("Address copied", { toasterId }),
  Success: (toasterId) =>
    toast.success("Sent 12.50 GRAM", { description: "To bob.ton", toasterId }),
  Error: (toasterId) =>
    toast.error("Could not send", {
      action: { label: "Try again", onClick: () => {} },
      toasterId,
    }),
  Warning: (toasterId) =>
    toast.warning("Your backup is not finished", { toasterId }),
  Info: (toasterId) => toast.info("You are on Testnet", { toasterId }),
  "With an action": (toasterId) =>
    toast("Contact removed", { action: undo, toasterId }),
  Loading: (toasterId) =>
    toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
      loading: "Sending…",
      success: "Sent 12.50 GRAM",
      error: "Could not send",
      toasterId,
    }),
  "Long text": (toasterId) =>
    toast.error("The transfer was not sent", {
      description:
        "The network is busy right now. Your money is still in the wallet, so you can try again in a minute.",
      toasterId,
    }),
  Persian: (toasterId) =>
    toast.success(<span lang="fa" dir="rtl">۱۲٫۵۰ گرم ارسال شد</span>, {
      action: { label: "دیدن", onClick: () => {} },
      toasterId,
    }),
}

export function ToastShowcase() {
  return (
    <section aria-label="Toast" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Toast</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Toast ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <div className="flex flex-wrap gap-3">
            {Object.entries(examples).map(([name, show]) => (
              <Button
                key={name}
                variant="secondary"
                onClick={() => show(mode)}
              >
                {name}
              </Button>
            ))}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">Over a dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Contact</DialogTitle>
                </DialogHeader>
                <DialogBody className="text-center text-[15px]/5 font-medium">
                  Pressing the toast keeps this open.
                </DialogBody>
                <DialogFooter>
                  <Button onClick={() => examples["With an action"](mode)}>
                    Remove
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          {/* Out of the flow, or it would add a gap. Not fixed, since that would
              put the toasts below the dialogs. */}
          <div className="absolute">
            <Toaster id={mode} />
          </div>
        </section>
      ))}
    </section>
  )
}
