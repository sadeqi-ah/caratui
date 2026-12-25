import { Package, Swap, Wallet } from "@/components/example-icons"
import { SuggestionCard, Suggestions } from "@/registry/carat/ui/suggestions"

export default function SuggestionsStartExample() {
  return (
    <Suggestions className="w-full max-w-sm flex-col">
      <SuggestionCard icon={<Wallet />} description="This month, by category">
        Where does my money go?
      </SuggestionCard>
      <SuggestionCard icon={<Swap />} description="At the best rate now">
        Swap some GRAM
      </SuggestionCard>
      <SuggestionCard icon={<Package />} description="From the last week">
        Where are my orders?
      </SuggestionCard>
    </Suggestions>
  )
}
