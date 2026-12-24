"use client"

import * as React from "react"

import { Example, ExampleSection } from "@/components/example-section"
import { Bell, Lock } from "@/components/example-icons"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Card, CardContent } from "@/registry/carat/ui/card"
import { Combobox, type ComboboxOption } from "@/registry/carat/ui/combobox"
import {
  Field,
  FieldCount,
  FieldDescription,
  FieldFooter,
  FieldLabel,
} from "@/registry/carat/ui/field"
import { Slider } from "@/registry/carat/ui/slider"
import { Textarea } from "@/registry/carat/ui/textarea"
import { Toggle } from "@/registry/carat/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/registry/carat/ui/toggle-group"

const countries: ComboboxOption[] = [
  { value: "am", label: "Armenia", detail: "+374" },
  { value: "de", label: "Germany", keywords: ["Deutschland"], detail: "+49" },
  { value: "ge", label: "Georgia", detail: "+995" },
  { value: "ir", label: "Iran", keywords: ["Persia"], detail: "+98" },
  { value: "nl", label: "Netherlands", keywords: ["Holland"], detail: "+31" },
  { value: "tr", label: "Türkiye", keywords: ["Turkey"], detail: "+90" },
  { value: "ae", label: "United Arab Emirates", keywords: ["UAE"], detail: "+971" },
  { value: "gb", label: "United Kingdom", keywords: ["UK"], detail: "+44" },
  { value: "us", label: "United States", keywords: ["USA"], detail: "+1", disabled: true },
]

const people: ComboboxOption[] = ["alex.ton", "maria.ton", "sam.ton", "ali.ton"].map(
  (name) => ({
    value: name,
    label: name,
    media: (
      <Avatar className="size-6 text-xs">
        <AvatarFallback>{name[0].toUpperCase()}</AvatarFallback>
      </Avatar>
    ),
  })
)

const cities = ["تهران", "اصفهان", "شیراز", "تبریز", "مشهد", "یزد"].map(
  (city) => ({ value: city, label: city })
)

export function FormShowcase() {
  return (
    <ExampleSection title="Form controls">
      {(container) => (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Controls container={container} />
          <Card>
            <CardContent>
              <Controls container={container} />
            </CardContent>
          </Card>
        </div>
      )}
    </ExampleSection>
  )
}

function Controls({ container }: { container: HTMLElement | null }) {
  const id = React.useId()
  const [text, setText] = React.useState("Dinner on Friday")
  const [fee, setFee] = React.useState([40])
  const [prices, setPrices] = React.useState([20, 70])
  const [person, setPerson] = React.useState<string | null>("maria.ton")
  const [search, setSearch] = React.useState("")
  const [found, setFound] = React.useState("")
  const max = 120

  // Stands in for a server that takes a while.
  React.useEffect(() => {
    const timer = setTimeout(() => setFound(search), 600)
    return () => clearTimeout(timer)
  }, [search])

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <Example title="Textarea">
        <Field>
          <FieldLabel htmlFor={`${id}-comment`}>Comment</FieldLabel>
          <Textarea
            id={`${id}-comment`}
            placeholder="Write a comment"
            value={text}
            aria-invalid={text.length > max || undefined}
            onChange={(event) => setText(event.target.value)}
          />
          <FieldFooter>
            <FieldDescription>Everyone can read it.</FieldDescription>
            <FieldCount value={text.length} max={max} />
          </FieldFooter>
        </Field>
      </Example>
      <Example title="Slider">
        <Slider
          aria-label="Share of your balance"
          value={fee}
          onValueChange={setFee}
          formatValue={(value) => `${value}%`}
        />
        <Slider
          thumbLabels={["Lowest price", "Highest price"]}
          value={prices}
          onValueChange={setPrices}
          minStepsBetweenThumbs={5}
        />
        <Slider aria-label="Not available" defaultValue={[60]} disabled />
      </Example>
      <Example title="Toggle">
        <div className="flex flex-wrap items-center gap-2">
          <Toggle defaultPressed>
            <Bell />
            Alerts
          </Toggle>
          <Toggle size="icon" aria-label="Lock">
            <Lock />
          </Toggle>
          <Toggle size="sm">Small</Toggle>
          <Toggle size="sm" disabled>
            Off
          </Toggle>
        </div>
        <ToggleGroup
          type="multiple"
          size="sm"
          defaultValue={["Tokens"]}
          aria-label="Show"
        >
          {["Tokens", "Collectibles", "Staking", "Domains", "Apps"].map(
            (name) => (
              <ToggleGroupItem key={name} value={name}>
                {name}
              </ToggleGroupItem>
            )
          )}
        </ToggleGroup>
      </Example>
      <Example title="Combobox">
        <Combobox
          aria-label="Country"
          placeholder="Country"
          name="country"
          options={countries}
          container={container}
        />
        <Combobox
          aria-label="Contact"
          placeholder="Contact"
          options={people}
          value={person}
          onValueChange={setPerson}
          container={container}
        />
        <Combobox
          aria-label="From a server"
          placeholder="Results from a server"
          options={countries.filter(({ label }) =>
            label.toLowerCase().includes(found.toLowerCase())
          )}
          filter={false}
          loading={search !== found}
          onSearchChange={setSearch}
          container={container}
        />
        <div dir="rtl" lang="fa">
          <Combobox
            aria-label="شهر"
            placeholder="شهر"
            emptyLabel="چیزی پیدا نشد"
            options={cities}
            container={container}
          />
        </div>
      </Example>
    </div>
  )
}
