"use client"

import { DataTable, type DataTableColumn } from "@/registry/carat/ui/data-table"

type Order = { id: string; name: string; amount: number; date: Date }

const names = ["سارا احمدی", "امید کریمی", "مینا راد", "رضا امینی"]
const orders: Order[] = Array.from({ length: 12 }, (_, index) => ({
  id: String(index),
  name: names[index % names.length],
  amount: [540, 128, 32][index % 3] * 1000,
  date: new Date(2026, 11, 14 - index),
}))

const numbers = new Intl.NumberFormat("fa-IR")
const dates = new Intl.DateTimeFormat("fa-IR", {
  calendar: "gregory",
  dateStyle: "medium",
})

const columns: DataTableColumn<Order>[] = [
  {
    id: "name",
    header: "مشتری",
    value: (order) => order.name,
    cell: (order) => order.name,
    className: "w-full font-semibold",
  },
  {
    id: "date",
    header: "تاریخ",
    value: (order) => order.date,
    cell: (order) => dates.format(order.date),
    className: "min-w-32 whitespace-nowrap text-muted-foreground",
  },
  {
    id: "amount",
    header: "مبلغ",
    value: (order) => order.amount,
    cell: (order) => numbers.format(order.amount),
    numeric: true,
  },
]

export default function DataTablePersianExample() {
  return (
    <div dir="rtl" lang="fa" className="w-full">
      <DataTable
        label="سفارش‌ها"
        data={orders}
        columns={columns}
        getRowId={(order) => order.id}
        getSearchText={(order) => order.name}
        getRowHref={(order) => `#order-${order.id}`}
        renderItem={(order) => ({
          title: order.name,
          description: dates.format(order.date),
          value: numbers.format(order.amount),
        })}
        filters={[
          {
            id: "date",
            label: "تاریخ",
            type: "date-range",
            value: (order) => order.date,
          },
        ]}
        defaultQuery={{ filters: { date: ["2026-12-05", "2026-12-14"] } }}
        pageSizes={[5, 10]}
        locale="fa-IR"
        labels={{
          search: "جستجو",
          filter: "فیلتر",
          sort: "ترتیب",
          clearFilters: "پاک کردن فیلترها",
          clearFilter: (filter) => `پاک کردن ${filter}`,
          columns: "ستون‌ها",
          showColumns: "نمایش ستون‌ها",
          rows: "ردیف",
          range: (from, to, total) => `${from} تا ${to} از ${total}`,
          results: (total) => `نمایش ${total} مورد`,
          openRow: (row) => `باز کردن ${row}`,
          noResultsTitle: "چیزی پیدا نشد",
          noResultsDescription: "کلمهٔ دیگری بنویسید، یا فیلترها را پاک کنید.",
          previousPage: "صفحهٔ قبل",
          nextPage: "صفحهٔ بعد",
          page: (page) => `صفحهٔ ${page}`,
          pageStatus: (page, count) => `صفحهٔ ${page} از ${count}`,
          pickDates: "انتخاب روزها",
          done: "تمام",
          previousMonth: "ماه قبل",
          nextMonth: "ماه بعد",
          close: "بستن",
        }}
      />
    </div>
  )
}
