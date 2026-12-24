"use client"

import * as React from "react"

import { Card, CardContent } from "@/registry/carat/ui/card"
import { Checkbox } from "@/registry/carat/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/carat/ui/field"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSection,
  ItemSectionLabel,
  ItemTitle,
} from "@/registry/carat/ui/item"
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupCardDescription,
  RadioGroupCardTitle,
  RadioGroupItem,
} from "@/registry/carat/ui/radio-group"

export function ChoiceShowcase() {
  return (
    <section aria-label="Checkbox and radio" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Checkbox and radio</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Choice ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <States />
          <div className="grid items-start gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Tokens />
            <Backup />
            <AutoLock />
            <Fee />
            <Card>
              <CardContent>
                <Fee />
              </CardContent>
            </Card>
            <Persian />
          </div>
        </section>
      ))}
    </section>
  )
}

const states = [
  ["Default", {}],
  ["Disabled", { disabled: true }],
  ["Invalid", { "aria-invalid": true }],
] as const

function States() {
  return (
    <div className="flex flex-wrap gap-x-12 gap-y-6">
      {(["default", "sm"] as const).map((size) =>
        states.map(([label, props]) => (
          <div key={size + label} className="flex flex-col gap-3">
            <p className="text-[13px]/[18px] font-bold text-muted-foreground">
              {size === "sm" ? `${label}, small` : label}
            </p>
            <div className="flex items-center gap-4">
              {([false, true, "indeterminate"] as const).map((checked) => (
                <Checkbox
                  key={String(checked)}
                  size={size}
                  defaultChecked={checked}
                  aria-label={`${label}, ${checked}`}
                  {...props}
                />
              ))}
              <RadioGroup
                defaultValue="b"
                orientation="horizontal"
                aria-label={label}
                className="w-auto flex-row"
              >
                <RadioGroupItem size={size} value="a" aria-label="A" {...props} />
                <RadioGroupItem size={size} value="b" aria-label="B" {...props} />
              </RadioGroup>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

const tokens = [
  ["Gram", "1,204.50 GRAM"],
  ["Tether", "350.00 USDT"],
  ["Notcoin", "9,800 NOT"],
]

function Tokens() {
  const [shown, setShown] = React.useState(["Gram", "Tether"])
  const all = shown.length === tokens.length

  return (
    <ItemSection>
      <ItemSectionLabel>Show in wallet</ItemSectionLabel>
      <ItemGroup>
        <Item asChild>
          <label>
            <Checkbox
              checked={all || (shown.length > 0 && "indeterminate")}
              onCheckedChange={() =>
                setShown(all ? [] : tokens.map(([name]) => name))
              }
            />
            <ItemContent>
              <ItemTitle>All tokens</ItemTitle>
            </ItemContent>
          </label>
        </Item>
        {tokens.map(([name, amount]) => (
          <Item key={name} asChild>
            <label>
              <Checkbox
                checked={shown.includes(name)}
                onCheckedChange={(checked) =>
                  setShown((current) =>
                    checked
                      ? [...current, name]
                      : current.filter((other) => other !== name)
                  )
                }
              />
              <ItemContent>
                <ItemTitle>{name}</ItemTitle>
                <ItemDescription>{amount}</ItemDescription>
              </ItemContent>
            </label>
          </Item>
        ))}
        <Item asChild>
          <label>
            <Checkbox defaultChecked disabled />
            <ItemContent>
              <ItemTitle>Toncoin staking</ItemTitle>
              <ItemDescription>Always shown</ItemDescription>
            </ItemContent>
          </label>
        </Item>
      </ItemGroup>
    </ItemSection>
  )
}

function Backup() {
  const id = React.useId()
  const [understood, setUnderstood] = React.useState(false)

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <Field orientation="horizontal">
          <Checkbox id={`${id}-saved`} defaultChecked />
          <FieldLabel htmlFor={`${id}-saved`}>
            I wrote down my secret phrase
          </FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox
            id={`${id}-understood`}
            checked={understood}
            onCheckedChange={(checked) => setUnderstood(checked === true)}
            aria-invalid={!understood}
            aria-describedby={`${id}-error`}
          />
          <FieldContent>
            <FieldLabel htmlFor={`${id}-understood`}>
              I understand that nobody can restore it
            </FieldLabel>
            <FieldError id={`${id}-error`}>
              {understood ? null : "Tick this to continue."}
            </FieldError>
          </FieldContent>
        </Field>
        <Field orientation="horizontal">
          <Checkbox id={`${id}-news`} disabled aria-describedby={`${id}-hint`} />
          <FieldContent>
            <FieldLabel htmlFor={`${id}-news`}>Send me security news</FieldLabel>
            <FieldDescription id={`${id}-hint`}>
              At most one message a month.
            </FieldDescription>
          </FieldContent>
        </Field>
        <Field orientation="horizontal">
          <Checkbox id={`${id}-again`} size="sm" />
          <FieldLabel htmlFor={`${id}-again`}>Don’t show this again</FieldLabel>
        </Field>
      </CardContent>
    </Card>
  )
}

function AutoLock() {
  const id = React.useId()

  return (
    <ItemSection>
      <ItemSectionLabel id={id}>Auto-lock</ItemSectionLabel>
      <RadioGroup defaultValue="5" aria-labelledby={id}>
        <ItemGroup>
          {[
            ["0", "Right away"],
            ["5", "After 5 minutes"],
            ["60", "After 1 hour"],
            ["never", "Never"],
          ].map(([value, title]) => (
            <Item key={value} asChild>
              <label>
                <RadioGroupItem value={value} disabled={value === "never"} />
                <ItemContent>
                  <ItemTitle>{title}</ItemTitle>
                </ItemContent>
              </label>
            </Item>
          ))}
        </ItemGroup>
      </RadioGroup>
    </ItemSection>
  )
}

function Fee() {
  // In a form, to cover the hidden inputs that Radix adds.
  return (
    <form>
      <Field>
        <FieldLabel>Network fee</FieldLabel>
        <RadioGroup name="fee" defaultValue="fast" aria-label="Network fee">
          <RadioGroupCard value="fast">
            <RadioGroupCardTitle>Fast</RadioGroupCardTitle>
            <RadioGroupCardDescription>
              About 5 seconds, 0.05 GRAM
            </RadioGroupCardDescription>
          </RadioGroupCard>
          <RadioGroupCard value="normal">
            <RadioGroupCardTitle>Normal</RadioGroupCardTitle>
            <RadioGroupCardDescription>
              About 30 seconds, 0.01 GRAM
            </RadioGroupCardDescription>
          </RadioGroupCard>
          <RadioGroupCard value="free" disabled>
            <RadioGroupCardTitle>Free</RadioGroupCardTitle>
            <RadioGroupCardDescription>
              Not available for this token
            </RadioGroupCardDescription>
          </RadioGroupCard>
        </RadioGroup>
      </Field>
    </form>
  )
}

function Persian() {
  const id = React.useId()

  return (
    <div dir="rtl" lang="fa" className="flex flex-col gap-4">
      <RadioGroup defaultValue="fast" dir="rtl" aria-label="کارمزد شبکه">
        <RadioGroupCard value="fast">
          <RadioGroupCardTitle>سریع</RadioGroupCardTitle>
          <RadioGroupCardDescription>حدود ۵ ثانیه</RadioGroupCardDescription>
        </RadioGroupCard>
        <RadioGroupCard value="normal">
          <RadioGroupCardTitle>معمولی</RadioGroupCardTitle>
          <RadioGroupCardDescription>حدود ۳۰ ثانیه</RadioGroupCardDescription>
        </RadioGroupCard>
      </RadioGroup>
      <Field orientation="horizontal">
        <Checkbox id={id} defaultChecked />
        <FieldLabel htmlFor={id}>عبارت محرمانه را یادداشت کردم</FieldLabel>
      </Field>
    </div>
  )
}
