import { Alert, AlertDescription, AlertTitle } from "@/registry/carat/ui/alert"

export default function AlertVariantsExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Alert>
        <AlertTitle>Version 2 is here</AlertTitle>
        <AlertDescription>Swaps are now twice as fast.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <AlertTitle>The network is busy</AlertTitle>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Back up your wallet</AlertTitle>
      </Alert>
      <Alert variant="destructive" role="status">
        <AlertTitle>This address is on a scam list</AlertTitle>
      </Alert>
    </div>
  )
}
