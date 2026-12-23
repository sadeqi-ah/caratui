"use client"

import * as React from "react"

import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import {
  Field,
  FieldAction,
  FieldDescription,
  FieldError,
  FieldHeader,
  FieldLabel,
} from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"

const states = [
  ["Default", {}],
  ["Filled", { defaultValue: "alice.ton" }],
  ["Invalid", { defaultValue: "alice.ton", "aria-invalid": true }],
  ["Disabled", { disabled: true }],
] as const

export function InputShowcase() {
  return (
    <section aria-label="Input" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Input</h2>
      {["Light", "Dark"].map((mode) => (
        <section
          key={mode}
          aria-label={`Input ${mode}`}
          className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
        >
          <h3 className="text-[17px]/5 font-bold">{mode}</h3>
          <Examples title="On page background" />
          <div
            data-surface="card"
            className="-mx-2 rounded-3xl bg-card px-2 py-5 text-card-foreground sm:-mx-5 sm:p-5"
          >
            <Examples title="On card" />
          </div>
        </section>
      ))}
    </section>
  )
}

function Examples({ title }: { title: string }) {
  const id = React.useId()

  return (
    <div className="flex flex-col gap-5">
      <h4 className="text-[13px]/[18px] font-bold text-muted-foreground">
        {title}
      </h4>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {states.map(([label, props]) => (
          <Field key={label}>
            <FieldLabel htmlFor={id + label}>{label}</FieldLabel>
            <Input id={id + label} placeholder="Address or domain" {...props} />
          </Field>
        ))}
        <Field>
          <FieldLabel htmlFor={id + "recipient"}>Recipient</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id={id + "recipient"}
              placeholder="Address or domain"
              aria-describedby={id + "hint"}
            />
            <InputGroupAddon align="inline-end">
              <Button size="sm" variant="soft">
                Paste
              </Button>
            </InputGroupAddon>
          </InputGroup>
          <FieldDescription id={id + "hint"}>
            Check the address before you send.
          </FieldDescription>
        </Field>
        <Field>
          <FieldHeader>
            <FieldLabel htmlFor={id + "amount"}>Amount</FieldLabel>
            <FieldAction>Max: 12.5 TON</FieldAction>
          </FieldHeader>
          <Input
            id={id + "amount"}
            inputMode="decimal"
            defaultValue="40"
            aria-invalid
            aria-describedby={id + "error"}
          />
          <FieldError id={id + "error"}>
            You have 12.5 TON. Enter a smaller amount.
          </FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor={id + "search"}>Search</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              id={id + "search"}
              type="search"
              placeholder="Search tokens"
            />
          </InputGroup>
        </Field>
        <Field dir="rtl" lang="fa">
          <FieldLabel htmlFor={id + "persian"}>گیرنده</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput id={id + "persian"} placeholder="آدرس یا دامنه" />
            <InputGroupAddon align="inline-end">
              <Button size="sm" variant="soft">
                چسباندن
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </div>
    </div>
  )
}

function Search() {
  return (
    <IconPlaceholder
      hugeicons="Search01Icon"
      lucide="SearchIcon"
      tabler="IconSearch"
      phosphor="MagnifyingGlassIcon"
      remixicon="RiSearchLine"
      aria-hidden
    />
  )
}
