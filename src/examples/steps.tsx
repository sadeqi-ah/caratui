import {
  Step,
  StepDescription,
  StepTitle,
  Steps,
} from "@/registry/carat/ui/steps"

export default function StepsExample() {
  return (
    <Steps>
      <Step status="done">
        <StepTitle>Signed</StepTitle>
        <StepDescription>14:32</StepDescription>
      </Step>
      <Step status="working">
        <StepTitle>Confirming</StepTitle>
        <StepDescription>Usually takes 10 seconds</StepDescription>
      </Step>
      <Step status="upcoming">
        <StepTitle>Received by alex.ton</StepTitle>
      </Step>
    </Steps>
  )
}
