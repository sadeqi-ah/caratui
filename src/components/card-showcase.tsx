import { Token } from "@/components/item-showcase"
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
import { ItemGroup } from "@/registry/carat/ui/item"

export function CardShowcase() {
  return (
    <section aria-label="Card" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Card</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Card ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Back up your wallet</CardTitle>
                <CardDescription>It takes about a minute.</CardDescription>
              </CardHeader>
              <CardContent>
                Write down 24 words and keep them somewhere safe. Nobody can
                restore them for you.
              </CardContent>
              <CardFooter>
                <Button variant="secondary">Later</Button>
                <Button>Back up</Button>
              </CardFooter>
            </Card>
            <Card>
              <CardContent className="flex flex-col gap-1">
                <span className="text-[13px]/[18px] font-bold text-muted-foreground">
                  Balance
                </span>
                <span className="text-[30px]/[38px] font-extrabold">
                  1,204.50 GRAM
                </span>
                <span className="text-muted-foreground">$602.25</span>
              </CardContent>
              <CardFooter>
                <Button variant="secondary">Receive</Button>
                <Button>Send</Button>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Assets</CardTitle>
                <CardAction>
                  <Button size="sm" variant="link">
                    See all
                  </Button>
                </CardAction>
              </CardHeader>
              <ItemGroup>
                <Token name="Gram" symbol="GRAM" amount="1,204.50" fiat="$602.25" />
                <Token name="Tether" symbol="USDT" amount="350.00" fiat="$350.00" />
              </ItemGroup>
            </Card>
            <Card size="sm">
              <CardHeader>
                <CardTitle>Connect to Fragment?</CardTitle>
                <CardDescription>
                  It will see your address and balance.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button size="sm" variant="secondary">
                  Cancel
                </Button>
                <Button size="sm">Connect</Button>
              </CardFooter>
            </Card>
            <Card variant="outline">
              <CardHeader>
                <CardTitle>Network fee</CardTitle>
              </CardHeader>
              <CardContent>You pay it to the network, not to us.</CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Stake your Gram</CardTitle>
                <CardDescription>Earn rewards while you hold.</CardDescription>
              </CardHeader>
              <CardFooter>
                <Button>Start</Button>
              </CardFooter>
            </Card>
          </div>
        </section>
      ))}
    </section>
  )
}
