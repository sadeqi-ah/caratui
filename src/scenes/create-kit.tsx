"use client"

import { Copy, More, Pencil, Share, Trash } from "@/components/example-icons"
import TransactionsExample from "@/examples/transactions"
import { Button } from "@/registry/carat/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/carat/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import { Field, FieldLabel } from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"
import { Switch } from "@/registry/carat/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

/** What a style changes most, at once: a card, a field, buttons and a menu. */
export default function CreateKitScene() {
  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-background p-3">
      <Card>
        <CardHeader>
          <CardTitle>Send GRAM</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Input aria-label="To" placeholder="Address or name" />
          <Tabs defaultValue="standard">
            <TabsList aria-label="Speed" className="w-full">
              <TabsTrigger value="standard">Standard</TabsTrigger>
              <TabsTrigger value="fast">Fast</TabsTrigger>
              <TabsTrigger value="custom">Custom</TabsTrigger>
            </TabsList>
          </Tabs>
          <Field orientation="horizontal" className="justify-between">
            <FieldLabel htmlFor="hide">Hide the amount</FieldLabel>
            <Switch id="hide" defaultChecked />
          </Field>
        </CardContent>
        <CardFooter className="*:flex-1">
          <Button>Send</Button>
          <Button variant="secondary">Cancel</Button>
        </CardFooter>
      </Card>
      <section aria-labelledby="activity" className="flex flex-col gap-2">
        <div className="flex items-center justify-between ps-1">
          <h2 id="activity" className="text-[17px]/5 font-bold">
            Activity
          </h2>
          <DropdownMenu defaultOpen modal={false}>
            <DropdownMenuTrigger asChild>
              <Button size="icon-sm" variant="secondary" aria-label="More">
                <More />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Copy />
                Copy address
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Pencil />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive">
                <Trash />
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <TransactionsExample />
      </section>
    </main>
  )
}
