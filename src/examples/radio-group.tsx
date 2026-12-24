import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupCardDescription,
  RadioGroupCardTitle,
} from "@/registry/carat/ui/radio-group"

export default function RadioGroupExample() {
  return (
    <RadioGroup
      defaultValue="fast"
      aria-label="Network fee"
      className="w-full max-w-xs"
    >
      <RadioGroupCard value="slow">
        <RadioGroupCardTitle>Slow</RadioGroupCardTitle>
        <RadioGroupCardDescription>About a minute</RadioGroupCardDescription>
      </RadioGroupCard>
      <RadioGroupCard value="fast">
        <RadioGroupCardTitle>Fast</RadioGroupCardTitle>
        <RadioGroupCardDescription>About 5 seconds</RadioGroupCardDescription>
      </RadioGroupCard>
    </RadioGroup>
  )
}
