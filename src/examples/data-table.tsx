"use client"

import { DataTable, type DataTableColumn } from "@/registry/carat/ui/data-table"

type Payment = { id: string; name: string; amount: number }

const names = ["Sara Lind", "Omid Karimi", "Lena Vogt", "Tomas Reyes"]
const payments: Payment[] = Array.from({ length: 12 }, (_, index) => ({
  id: String(index),
  name: names[index % names.length],
  amount: [540, 128, 32][index % 3],
}))

const columns: DataTableColumn<Payment>[] = [
  {
    id: "name",
    header: "Customer",
    value: (payment) => payment.name,
    cell: (payment) => payment.name,
    className: "w-full",
  },
  {
    id: "amount",
    header: "Amount",
    value: (payment) => payment.amount,
    cell: (payment) => `$${payment.amount}`,
    numeric: true,
  },
]

export default function DataTableExample() {
  return (
    <div className="w-full">
      <DataTable
        label="Payments"
        data={payments}
        columns={columns}
        getRowId={(payment) => payment.id}
        getSearchText={(payment) => payment.name}
        renderItem={(payment) => ({
          title: payment.name,
          value: `$${payment.amount}`,
        })}
        pageSizes={[5, 10]}
        exportName="payments"
      />
    </div>
  )
}
