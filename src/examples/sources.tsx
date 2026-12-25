import { MessageText } from "@/registry/carat/ui/message"
import { SourceNumber, Sources, type Source } from "@/registry/carat/ui/sources"

const sources: Source[] = [
  {
    title: "Rates of 12 December",
    href: "https://bank.example/rates",
    text: "The new rate holds from noon. Shops have a day to follow it.",
  },
  {
    title: "Why prices moved today",
    href: "https://news.example/prices",
    text: "Most shops follow the central bank, though not all at once.",
  },
  { title: "How shops set a rate", href: "https://reports.example/shops" },
]

export default function SourcesExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <MessageText>
        <p>
          The rate changed at noon. Most shops follow the central bank.
          <SourceNumber source={sources[0]}>1</SourceNumber>
          <SourceNumber source={sources[1]}>2</SourceNumber>
        </p>
      </MessageText>
      <Sources sources={sources} />
    </div>
  )
}
