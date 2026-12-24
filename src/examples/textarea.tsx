import { Textarea } from "@/registry/carat/ui/textarea"

export default function TextareaExample() {
  return (
    <Textarea
      aria-label="Comment"
      placeholder="A comment for the recipient"
      className="w-full max-w-xs"
    />
  )
}
