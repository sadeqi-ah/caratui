import * as React from "react"

import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import { Card, CardContent } from "@/registry/carat/ui/card"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/carat/ui/field"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemTitle,
} from "@/registry/carat/ui/item"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/carat/ui/select"

const languages = ["English", "Русский", "Español", "Türkçe", "فارسی"]
const tokens = [
  { name: "Gram", amount: "1,204.50" },
  { name: "Tether", amount: "350.00" },
  { name: "A token with a very long name that does not fit", amount: "9,800" },
]
const countries = Array.from({ length: 24 }, (_, i) => `Country ${i + 1}`)

export function SelectShowcase() {
  return (
    <section aria-label="Select" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Select</h2>
      {["Light", "Dark"].map((mode) => (
        <Examples key={mode} mode={mode} />
      ))}
    </section>
  )
}

// The menus render inside their example, to take its colors.
function Examples({ mode }: { mode: string }) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)

  const states = (surface: string) => (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {["Default", "Filled", "Invalid", "Disabled"].map((state) => {
        const id = `${mode}-${surface}-${state}`
        const invalid = state === "Invalid"

        return (
          <Field key={state}>
            <FieldLabel htmlFor={id}>{state}</FieldLabel>
            <Select
              defaultValue={
                state === "Filled" || state === "Disabled"
                  ? "English"
                  : undefined
              }
              disabled={state === "Disabled"}
            >
              <SelectTrigger
                id={id}
                aria-invalid={invalid || undefined}
                aria-describedby={`${id}-hint`}
              >
                <SelectValue placeholder="Choose a language" />
              </SelectTrigger>
              <SelectContent container={container}>
                {languages.map((language) => (
                  <SelectItem key={language} value={language}>
                    {language}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {invalid ? (
              <FieldError id={`${id}-hint`}>Choose a language.</FieldError>
            ) : (
              <FieldDescription id={`${id}-hint`}>
                You can change this later.
              </FieldDescription>
            )}
          </Field>
        )
      })}
    </div>
  )

  return (
    <section
      ref={setContainer}
      aria-label={`Select ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      {states("page")}
      <Card>
        <CardContent>{states("card")}</CardContent>
      </Card>
      <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Select defaultValue="Gram">
          <SelectTrigger aria-label="Token">
            <SelectValue />
          </SelectTrigger>
          <SelectContent container={container}>
            {tokens.map(({ name, amount }) => (
              <SelectItem key={name} value={name} detail={amount}>
                <Avatar size="xs" aria-hidden>
                  <AvatarFallback>{name[0]}</AvatarFallback>
                </Avatar>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger aria-label="Country">
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent container={container}>
            <SelectGroup>
              <SelectLabel>Suggested</SelectLabel>
              <SelectItem value="near">Near you</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>All</SelectLabel>
              {countries.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <ItemGroup>
          <Item>
            <ItemContent>
              <ItemTitle>Currency</ItemTitle>
            </ItemContent>
            <ItemActions>
              <Select defaultValue="USD">
                <SelectTrigger size="sm" aria-label="Currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end" container={container}>
                  {["USD", "EUR", "RUB"].map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </ItemActions>
          </Item>
        </ItemGroup>
        <Select defaultValue="گرم" dir="rtl">
          <SelectTrigger aria-label="توکن">
            <SelectValue />
          </SelectTrigger>
          <SelectContent container={container}>
            {["گرم", "تتر"].map((name) => (
              <SelectItem key={name} value={name} detail="۱۲٫۵۰">
                <Avatar size="xs" aria-hidden>
                  <AvatarFallback>{name[0]}</AvatarFallback>
                </Avatar>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">In a dialog</Button>
          </DialogTrigger>
          <DialogContent container={container}>
            <DialogHeader>
              <DialogTitle>Language</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Select defaultValue="English">
                <SelectTrigger aria-label="Language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={container}>
                  {languages.map((language) => (
                    <SelectItem key={language} value={language}>
                      {language}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </DialogBody>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  )
}
