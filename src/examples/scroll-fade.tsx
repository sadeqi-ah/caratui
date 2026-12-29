import { ScrollArea } from "@/registry/carat/ui/scroll-area"
import { ScrollFade } from "@/registry/carat/ui/scroll-fade"

export default function ScrollFadeExample() {
  return (
    <ScrollArea className="h-64 w-full max-w-sm">
      <div className="sticky top-0 z-10 bg-background p-4 font-bold">
        Activity
        <ScrollFade />
      </div>
      {Array.from({ length: 12 }, (_, index) => (
        <p key={index} className="px-4 py-2">
          Transfer {index + 1}
        </p>
      ))}
    </ScrollArea>
  )
}
