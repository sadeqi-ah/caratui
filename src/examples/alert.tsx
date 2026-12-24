import { Alert, AlertDescription, AlertTitle } from "@/registry/carat/ui/alert"

export default function AlertExample() {
  return (
    <Alert variant="success" className="w-full max-w-sm">
      <AlertTitle>You got 62.56 USDT</AlertTitle>
      <AlertDescription>It is in your wallet now.</AlertDescription>
    </Alert>
  )
}
