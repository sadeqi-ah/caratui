"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
} from "@/registry/carat/ui/data-table"
import { Field, FieldLabel } from "@/registry/carat/ui/field"
import { NumberInput } from "@/registry/carat/ui/number-input"

type User = { id: string; name: string; orders: number; joined: Date }

const names = ["Sara Lind", "Omid Karimi", "Lena Vogt", "Tomas Reyes"]
const users: User[] = Array.from({ length: 24 }, (_, index) => ({
  id: String(index),
  name: names[index % names.length],
  orders: (index * 7) % 45,
  joined: new Date(2026, 11, 14 - index),
}))

const dates = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" })

const columns: DataTableColumn<User>[] = [
  {
    id: "name",
    header: "User",
    value: (user) => user.name,
    cell: (user) => user.name,
    className: "w-full font-semibold",
  },
  {
    id: "orders",
    header: "Orders",
    value: (user) => user.orders,
    cell: (user) => user.orders,
    numeric: true,
    className: "min-w-24",
  },
  {
    id: "joined",
    header: "Joined",
    value: (user) => user.joined,
    cell: (user) => dates.format(user.joined),
    className: "min-w-32 whitespace-nowrap text-muted-foreground",
  },
]

export default function DataTableFiltersExample() {
  const [least, setLeast] = React.useState<number | null>(null)

  const filters: DataTableFilter<User>[] = [
    {
      id: "joined",
      label: "Joined",
      type: "date-range",
      value: (user) => user.joined,
      presets: [
        {
          label: "First week",
          value: { from: new Date(2026, 11, 1), to: new Date(2026, 11, 7) },
        },
        {
          label: "December",
          value: { from: new Date(2026, 11, 1), to: new Date(2026, 11, 31) },
        },
      ],
      max: new Date(2026, 11, 31),
    },
    {
      id: "orders",
      label: "Orders",
      type: "custom",
      summary: least === null ? undefined : `${least} or more`,
      onClear: () => setLeast(null),
      test: (user) => user.orders >= (least ?? 0),
      render: (close) => (
        <OrdersFilter
          value={least}
          onApply={(value) => {
            setLeast(value)
            close()
          }}
        />
      ),
    },
  ]

  return (
    <div className="w-full">
      <DataTable
        label="Users"
        data={users}
        columns={columns}
        filters={filters}
        getRowId={(user) => user.id}
        getSearchText={(user) => user.name}
        renderItem={(user) => ({
          title: user.name,
          description: dates.format(user.joined),
          value: user.orders,
        })}
        defaultQuery={{ filters: { joined: ["2026-12-01", "2026-12-14"] } }}
        pageSizes={[5, 10]}
        locale="en-GB"
      />
    </div>
  )
}

/** Anything can go here, such as a list of conditions. */
function OrdersFilter({
  value,
  onApply,
}: {
  value: number | null
  onApply: (value: number | null) => void
}) {
  const id = React.useId()
  const [least, setLeast] = React.useState(value ?? 10)

  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel htmlFor={id}>At least this many orders</FieldLabel>
        <NumberInput
          id={id}
          value={least}
          min={0}
          onValueChange={(value) => setLeast(value ?? 0)}
        />
      </Field>
      <Button type="button" size="sm" onClick={() => onApply(least)}>
        Show them
      </Button>
    </div>
  )
}
