import { Search, Swap, Wallet } from "@/components/example-icons"
import {
  Reasoning,
  ReasoningContent,
  ReasoningStep,
  ReasoningSteps,
  ReasoningTrigger,
} from "@/registry/carat/ui/reasoning"

export default function ReasoningExample() {
  return (
    <Reasoning defaultOpen className="max-w-xs">
      <ReasoningTrigger>Thought for 8 seconds</ReasoningTrigger>
      <ReasoningContent>
        <ReasoningSteps>
          <ReasoningStep icon={<Search />} description="38 of them are food">
            Found the payments of December
          </ReasoningStep>
          <ReasoningStep
            icon={<Swap />}
            description="With the rate of each day"
          >
            Changed euros to dollars
          </ReasoningStep>
          <ReasoningStep icon={<Wallet />} description="$470 in that month">
            Compared with November
          </ReasoningStep>
        </ReasoningSteps>
      </ReasoningContent>
    </Reasoning>
  )
}
