"use client"

import * as React from "react"

import { Pagination } from "@/registry/carat/ui/pagination"

export default function PaginationExample() {
  const [page, setPage] = React.useState(8)

  return <Pagination page={page} count={24} onPageChange={setPage} />
}
