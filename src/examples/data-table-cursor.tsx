"use client"

import * as React from "react"

import { Badge } from "@/registry/carat/ui/badge"
import { Button } from "@/registry/carat/ui/button"
import {
  DataTable,
  type DataTableColumn,
  type DataTableQuery,
} from "@/registry/carat/ui/data-table"

type User = { id: string; name: string; isActive: boolean; orders: number }

const columns: DataTableColumn<User>[] = [
  {
    id: "name",
    header: "User",
    sortable: true,
    cell: (user) => user.name,
    className: "w-full font-semibold",
  },
  {
    id: "status",
    header: "Status",
    cell: (user) => <Status user={user} />,
    className: "min-w-28",
  },
  {
    id: "orders",
    header: "Orders",
    sortable: true,
    numeric: true,
    cell: (user) => user.orders,
    className: "min-w-24",
  },
]

const firstQuery: DataTableQuery = {
  search: "",
  filters: {},
  sort: { column: "orders", direction: "desc" },
  page: 1,
  pageSize: 5,
}

export default function DataTableCursorExample() {
  const [query, setQuery] = React.useState(firstQuery)
  const [answer, setAnswer] = React.useState<Answer>({ users: [], next: null })
  const [isLoading, setLoading] = React.useState(true)
  // Where each page starts. The first one starts at the beginning.
  const cursors = React.useRef<(string | null)[]>([null])

  React.useEffect(() => {
    let isCurrent = true
    askServer(query, cursors.current[query.page - 1]).then((answer) => {
      if (!isCurrent) return
      cursors.current[query.page] = answer.next
      setAnswer(answer)
      setLoading(false)
    })
    return () => {
      isCurrent = false
    }
  }, [query])

  return (
    <div className="w-full">
      <DataTable
        label="Users"
        data={answer.users}
        columns={columns}
        getRowId={(user) => user.id}
        getRowLabel={(user) => user.name}
        renderItem={(user) => ({
          title: user.name,
          description: `${user.orders} orders`,
          value: <Status user={user} />,
        })}
        searchable
        searchDelay={300}
        pageSizes={[5, 10]}
        query={query}
        onQueryChange={(next) => {
          setQuery(next)
          setLoading(true)
        }}
        cursor={{ hasPrevious: query.page > 1, hasNext: answer.next !== null }}
        loading={isLoading}
        bulkActions={(_, clear) => (
          <Button type="button" size="sm" onClick={clear}>
            Write to them
          </Button>
        )}
      />
    </div>
  )
}

function Status({ user }: { user: User }) {
  return (
    <Badge variant={user.isActive ? "success" : "warning"} size="sm">
      {user.isActive ? "Active" : "Trial"}
    </Badge>
  )
}

type Answer = {
  users: User[]
  /** Where the next page starts. The server says no more than this. */
  next: string | null
}

const names = ["Sara Lind", "Omid Karimi", "Lena Vogt", "Tomas Reyes", "Mina Rad"]
const users: User[] = Array.from({ length: 23 }, (_, index) => ({
  id: `user-${index + 1}`,
  name: `${names[index % names.length]} ${index + 1}`,
  isActive: index % 3 !== 1,
  orders: (index * 17) % 43,
}))

/** A slow server that is not there. Yours goes here. */
async function askServer(
  { search, sort, pageSize }: DataTableQuery,
  cursor: string | null
): Promise<Answer> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  const found = users
    .filter((user) => user.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const order =
        sort?.column === "orders"
          ? a.orders - b.orders
          : a.name.localeCompare(b.name)
      return sort?.direction === "desc" ? -order : order
    })
  const start = cursor ? found.findIndex((user) => user.id === cursor) : 0
  return {
    users: found.slice(start, start + pageSize),
    next: found[start + pageSize]?.id ?? null,
  }
}
