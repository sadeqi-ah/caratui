"use client"

import * as React from "react"

import { Pager } from "@/registry/carat/ui/pagination"

export default function PaginationPagerExample() {
  const [page, setPage] = React.useState(3)

  return (
    <Pager
      page={page}
      // Your server says whether more comes after this page.
      hasNext={page < 5}
      onPageChange={setPage}
    />
  )
}
