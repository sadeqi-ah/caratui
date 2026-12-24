"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Badge } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
} from "@/registry/carat/ui/data-table"
import { DropdownMenuItem } from "@/registry/carat/ui/dropdown-menu"
import { Skeleton } from "@/registry/carat/ui/skeleton"

type Status = "paid" | "pending" | "failed" | "refunded"

export type Payment = {
  id: string
  name: string
  address: string
  status: Status
  token: string
  date: Date
  amount: number
  fee: number
}

const statuses = {
  paid: { label: "Paid", variant: "success" },
  pending: { label: "Pending", variant: "warning" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "secondary" },
} as const

// Your data goes here. These are not real addresses.
const people = ["Sara Lind", "Omid Karimi", "Lena Vogt", "Tomas Reyes", "Mina Park", "Jon Aster", "Nora Bell", "Ivan Petrov", "Aiko Mori", "Paul Okafor", "Eva Rossi", "Reza Amini"]
const amounts = [540, 128.4, 32, 96, 14.25, 1204.5, 75, 210, 18.9, 360, 49.5]
const order: Status[] = ["paid", "pending", "paid", "failed", "refunded", "paid", "paid"]
const today = new Date(2026, 11, 14)

export const payments: Payment[] = Array.from({ length: 48 }, (_, i) => ({
  id: `payment-${i + 1}`,
  name: people[(i * 5) % people.length],
  address: `UQ${"BADC"[i % 4]}${"xcdkz"[i % 5]}…${(1000 + i * 137).toString(36)}`,
  status: order[i % order.length],
  token: i % 3 === 1 ? "Gram" : "USDT",
  date: new Date(2026, 11, 14, 9, 12 - i * 317),
  amount: amounts[i % amounts.length],
  fee: 0.01 * (1 + (i % 4)),
}))

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})
const dates = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

const StatusBadge = ({ status, size }: { status: Status; size?: "sm" }) => (
  <Badge variant={statuses[status].variant} size={size}>
    {statuses[status].label}
  </Badge>
)

const Person = ({ name }: { name: string }) => (
  <Avatar>
    <AvatarFallback>{name[0]}</AvatarFallback>
  </Avatar>
)

const columns: DataTableColumn<Payment>[] = [
  {
    id: "customer",
    header: "Customer",
    value: (payment) => payment.name,
    className: "w-full max-w-0 min-w-44",
    cell: ({ name, address }) => (
      <span className="flex items-center gap-3">
        <Person name={name} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-base/5 font-semibold">{name}</span>
          <span className="truncate text-[13px]/[18px] text-muted-foreground">
            {address}
          </span>
        </span>
      </span>
    ),
    skeleton: (
      <span className="flex items-center gap-3">
        <Skeleton className="size-9 rounded-full" />
        <span className="flex flex-col text-[13px]/[18px]">
          <Skeleton variant="text" className="w-30" />
          <Skeleton variant="text" className="w-20" />
        </span>
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    value: (payment) => statuses[payment.status].label,
    className: "min-w-28",
    cell: (payment) => <StatusBadge status={payment.status} />,
  },
  {
    id: "token",
    header: "Token",
    value: (payment) => payment.token,
    className: "min-w-22",
    cell: (payment) => payment.token,
  },
  {
    id: "date",
    header: "Date",
    value: (payment) => payment.date,
    className: "min-w-36 whitespace-nowrap text-muted-foreground tabular-nums",
    cell: (payment) => dates.format(payment.date),
  },
  {
    id: "amount",
    header: "Amount",
    value: (payment) => payment.amount,
    numeric: true,
    className: "min-w-26 font-semibold",
    cell: (payment) => money.format(payment.amount),
  },
  {
    id: "fee",
    header: "Network fee",
    value: (payment) => payment.fee,
    numeric: true,
    hidden: true,
    className: "min-w-28 text-muted-foreground",
    cell: (payment) => money.format(payment.fee),
  },
]

const filters: DataTableFilter<Payment>[] = [
  {
    id: "status",
    label: "Status",
    options: Object.entries(statuses).map(([value, { label }]) => ({
      value,
      label,
    })),
    test: (payment, option) => payment.status === option,
  },
  {
    id: "token",
    label: "Token",
    options: [
      { value: "USDT", label: "USDT" },
      { value: "Gram", label: "Gram" },
    ],
    test: (payment, option) => payment.token === option,
  },
  {
    id: "date",
    label: "Date",
    single: true,
    options: [
      { value: "0", label: "Today" },
      { value: "6", label: "Last 7 days" },
      { value: "29", label: "Last 30 days" },
    ],
    test: (payment, days) => {
      const from = new Date(today)
      from.setDate(from.getDate() - Number(days))
      return payment.date >= from
    },
  },
]

export function PaymentsTable({
  data = payments,
  loading,
  container,
}: {
  data?: Payment[]
  loading?: boolean
  /** Where the menus render. The end of the body by default. */
  container?: HTMLElement | null
}) {
  return (
    <DataTable
      label="Payments"
      data={data}
      loading={loading}
      columns={columns}
      filters={filters}
      container={container}
      getRowId={(payment) => payment.id}
      getSearchText={(payment) => `${payment.name} ${payment.address}`}
      defaultSort={{ column: "date", direction: "desc" }}
      exportName="payments"
      labels={{
        search: "Search customers",
        noResultsTitle: "No payments found",
        noResultsDescription: "Try another name, or clear the filters.",
        emptyTitle: "No payments yet",
        emptyDescription: "They show up here as soon as someone pays.",
      }}
      renderItem={(payment) => ({
        media: <Person name={payment.name} />,
        title: payment.name,
        description: dates.format(payment.date),
        value: money.format(payment.amount),
        detail: <StatusBadge status={payment.status} size="sm" />,
      })}
      rowActions={() => (
        <>
          <DropdownMenuItem>Open</DropdownMenuItem>
          <DropdownMenuItem>Copy address</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Refund</DropdownMenuItem>
        </>
      )}
      bulkActions={(_, clear) => (
        <>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="@max-2xl/data-table:hidden"
            onClick={clear}
          >
            Send again
          </Button>
          <Button type="button" size="sm" variant="destructive" onClick={clear}>
            Refund
          </Button>
        </>
      )}
    />
  )
}
