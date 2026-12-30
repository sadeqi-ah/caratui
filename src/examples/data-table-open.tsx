"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import { DataTable, type DataTableColumn } from "@/registry/carat/ui/data-table"
import { DropdownMenuItem } from "@/registry/carat/ui/dropdown-menu"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/carat/ui/sheet"

type Customer = { id: string; name: string; city: string; orders: number }

const customers: Customer[] = [
  { id: "1", name: "Sara Lind", city: "Malmö", orders: 42 },
  { id: "2", name: "Omid Karimi", city: "Shiraz", orders: 3 },
  { id: "3", name: "Lena Vogt", city: "Bremen", orders: 18 },
  { id: "4", name: "Tomas Reyes", city: "Lima", orders: 0 },
  { id: "5", name: "Mina Rad", city: "Tehran", orders: 7 },
]

const Picture = ({ name }: { name: string }) => (
  <Avatar>
    <AvatarFallback>{name[0]}</AvatarFallback>
  </Avatar>
)

const columns: DataTableColumn<Customer>[] = [
  {
    id: "name",
    header: "Customer",
    value: (customer) => customer.name,
    cell: ({ name }) => (
      <span className="flex items-center gap-2.5 font-semibold">
        <Picture name={name} />
        {name}
      </span>
    ),
    className: "w-full",
  },
  {
    id: "city",
    header: "City",
    value: (customer) => customer.city,
    cell: (customer) => customer.city,
    className: "min-w-28",
  },
  {
    id: "orders",
    header: "Orders",
    value: (customer) => customer.orders,
    cell: (customer) => customer.orders,
    numeric: true,
    className: "min-w-24",
  },
]

export default function DataTableOpenExample() {
  const [isOpen, setOpen] = React.useState(false)
  // Stays, so the sheet keeps its content while it goes away.
  const [customer, setCustomer] = React.useState(customers[0])

  return (
    <div className="w-full">
      <DataTable
        label="Customers"
        data={customers}
        columns={columns}
        getRowId={(customer) => customer.id}
        renderItem={({ name, city, orders }) => ({
          media: <Picture name={name} />,
          title: name,
          description: city,
          value: orders,
        })}
        // With getRowHref it is a link, which also opens in a new tab.
        onRowOpen={(customer) => {
          setCustomer(customer)
          setOpen(true)
        }}
        rowActions={() => (
          <>
            <DropdownMenuItem>Write a message</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">Block</DropdownMenuItem>
          </>
        )}
        bulkActions={(_, clear) => (
          <Button type="button" size="sm" onClick={clear}>
            Write to them
          </Button>
        )}
      />
      <Sheet open={isOpen} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{customer.name}</SheetTitle>
            <SheetDescription>{customer.city}</SheetDescription>
          </SheetHeader>
          <SheetBody>{customer.orders} orders until now.</SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  )
}
