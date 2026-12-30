"use client"

import * as React from "react"

import { Example, ExampleSection, Screen } from "@/components/example-section"
import { Dashboard } from "@/registry/carat/blocks/dashboard/components/dashboard"
import {
  type Payment,
  PaymentsTable,
} from "@/registry/carat/blocks/dashboard/components/payments-table"
import { Badge } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
} from "@/registry/carat/ui/data-table"
import { DropdownMenuItem } from "@/registry/carat/ui/dropdown-menu"

export function DashboardShowcase() {
  return (
    <ExampleSection title="Data table, Side cards, Dashboard">
      {(container) => (
        <>
          <Example title="Data table">
            <PaymentsTable container={container} />
          </Example>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Example title="In a narrow place" className="max-w-96">
              <PaymentsTable container={container} />
            </Example>
            <Example title="Loading, and nothing yet" className="max-w-96">
              <PaymentsTable loading data={none} container={container} />
              <PaymentsTable data={none} container={container} />
            </Example>
          </div>
          <Example title="Loading">
            <PaymentsTable loading data={none} container={container} />
          </Example>
          <Example title="From right to left">
            <div dir="rtl" lang="fa">
              <PersianTable container={container} />
            </div>
          </Example>
          <Example title="Dashboard">
            <App className="h-200" />
          </Example>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Example title="On a phone">
              <App className="h-180 max-w-96" />
            </Example>
            <Example title="A page with a list, on a phone">
              <App className="h-180 max-w-96" page="Payments" />
            </Example>
          </div>
        </>
      )}
    </ExampleSection>
  )
}

const none: Payment[] = []

function App({ className, page }: { className: string; page?: string }) {
  const [screen, setScreen] = React.useState<HTMLDivElement | null>(null)

  return (
    <Screen ref={setScreen} className={`@container-size ${className}`}>
      <div className="h-full overflow-y-auto [--screen-height:100cqh]">
        <Dashboard container={screen} defaultPage={page} />
      </div>
    </Screen>
  )
}

type Sale = {
  id: string
  name: string
  status: "paid" | "pending" | "failed"
  token: string
  date: Date
  amount: number
}

const names = ["سارا لیند", "امید کریمی", "لنا فوگت", "مینا پارک", "رضا امینی", "نورا بل"]
const states = {
  paid: { label: "پرداخت‌شده", variant: "success" },
  pending: { label: "در انتظار", variant: "warning" },
  failed: { label: "ناموفق", variant: "destructive" },
} as const
const stateNames = ["paid", "pending", "failed"] as const

const sales: Sale[] = Array.from({ length: 24 }, (_, i) => ({
  id: String(i),
  name: names[i % names.length],
  status: stateNames[(i * 2) % 3],
  token: i % 2 ? "Gram" : "USDT",
  date: new Date(2026, 11, 14 - i, 9, 12),
  amount: [540, 128.4, 32, 96, 1204.5][i % 5],
}))

const persianDate = new Intl.DateTimeFormat("fa-IR", {
  day: "numeric",
  month: "long",
})
const persianMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const SaleStatus = ({ sale, size }: { sale: Sale; size?: "sm" }) => (
  <Badge variant={states[sale.status].variant} size={size}>
    {states[sale.status].label}
  </Badge>
)

const saleColumns: DataTableColumn<Sale>[] = [
  { id: "name", header: "مشتری", value: (s) => s.name, cell: (s) => s.name, className: "w-full font-semibold" },
  { id: "status", header: "وضعیت", value: (s) => states[s.status].label, cell: (s) => <SaleStatus sale={s} />, className: "min-w-28" },
  { id: "token", header: "توکن", value: (s) => s.token, cell: (s) => s.token, className: "min-w-22" },
  { id: "date", header: "تاریخ", value: (s) => s.date, cell: (s) => persianDate.format(s.date), className: "min-w-30 text-muted-foreground" },
  { id: "amount", header: "مبلغ", value: (s) => s.amount, cell: (s) => persianMoney.format(s.amount), numeric: true, className: "min-w-28 font-semibold" },
]

const saleFilters: DataTableFilter<Sale>[] = [
  {
    id: "status",
    label: "وضعیت",
    options: stateNames.map((value) => ({ value, label: states[value].label })),
    test: (sale, option) => sale.status === option,
  },
]

const persianLabels = {
  search: "جستجوی مشتری",
  filter: "فیلتر",
  sort: "مرتب‌سازی",
  clearFilters: "پاک کردن فیلترها",
  clearFilter: (filter: string) => `پاک کردن ${filter}`,
  columns: "ستون‌ها",
  showColumns: "نمایش ستون‌ها",
  export: "خروجی",
  rows: "ردیف",
  range: (from: string, to: string, total: string) =>
    `${from} تا ${to} از ${total}`,
  results: (total: string) => `نمایش ${total} مورد`,
  selected: (count: string) => `${count} مورد انتخاب شد`,
  clearSelection: "لغو انتخاب",
  selectPage: "انتخاب همهٔ این صفحه",
  selectRow: (row: string) => `انتخاب ${row}`,
  actions: "کارها",
  rowActions: (row: string) => `کارهای ${row}`,
  noResultsTitle: "چیزی پیدا نشد",
  noResultsDescription: "نام دیگری بنویسید یا فیلترها را پاک کنید.",
  close: "بستن",
  previousPage: "صفحهٔ قبل",
  nextPage: "صفحهٔ بعد",
  page: (page: string) => `صفحهٔ ${page}`,
  pageStatus: (page: string, count: string) => `صفحهٔ ${page} از ${count}`,
}

function PersianTable({ container }: { container: HTMLElement | null }) {
  return (
    <DataTable
      label="پرداخت‌ها"
      locale="fa-IR"
      labels={persianLabels}
      data={sales}
      columns={saleColumns}
      filters={saleFilters}
      container={container}
      pageSizes={[5, 10]}
      getRowId={(sale) => sale.id}
      getSearchText={(sale) => sale.name}
      exportName="payments"
      renderItem={(sale) => ({
        title: sale.name,
        description: persianDate.format(sale.date),
        value: persianMoney.format(sale.amount),
        detail: <SaleStatus sale={sale} size="sm" />,
      })}
      rowActions={() => <DropdownMenuItem>باز کردن</DropdownMenuItem>}
      bulkActions={(_, clear) => (
        <Button size="sm" variant="destructive" onClick={clear}>
          برگشت پول
        </Button>
      )}
    />
  )
}
