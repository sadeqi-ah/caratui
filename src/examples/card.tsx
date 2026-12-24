import { Badge } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/carat/ui/card"

export default function CardExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Staking</CardTitle>
        <CardDescription>Up to 4.2% a year</CardDescription>
        <CardAction>
          <Badge variant="success">New</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        Your Gram stays yours, and you can take it back any day.
      </CardContent>
      <CardFooter>
        <Button className="flex-1">Start</Button>
      </CardFooter>
    </Card>
  )
}
