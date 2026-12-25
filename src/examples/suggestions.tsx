import { Suggestion, Suggestions } from "@/registry/carat/ui/suggestions"

export default function SuggestionsExample() {
  return (
    <Suggestions className="max-w-sm">
      <Suggestion>Compare with November</Suggestion>
      <Suggestion>Only restaurants</Suggestion>
      <Suggestion>Set a limit</Suggestion>
    </Suggestions>
  )
}
