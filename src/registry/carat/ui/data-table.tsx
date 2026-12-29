"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { downloadCsv } from "@/registry/carat/lib/csv"
import { Button, buttonVariants } from "@/registry/carat/ui/button"
import { Card } from "@/registry/carat/ui/card"
import { Checkbox } from "@/registry/carat/ui/checkbox"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/carat/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/carat/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"
import { Pagination } from "@/registry/carat/ui/pagination"
import { popoverColors } from "@/registry/carat/ui/popover"
import { Skeleton } from "@/registry/carat/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/carat/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/registry/carat/ui/toggle-group"

type Value = string | number | Date | null | undefined

type DataTableColumn<Row> = {
  id: string
  header: string
  cell: (row: Row) => React.ReactNode
  /** What to sort by and to export. Without it, the column does neither. */
  value?: (row: Row) => Value
  /** False keeps the order of the column out of the head. */
  sortable?: boolean
  /** Lines up with the end, and sorts from high to low first. */
  numeric?: boolean
  /** Starts hidden. The first column never is. */
  hidden?: boolean
  className?: string
  /** Stands in for the cell while the rows load. */
  skeleton?: React.ReactNode
}

type DataTableFilter<Row> = {
  id: string
  label: string
  options: { value: string; label: string }[]
  /** Does this row belong to the option? Not used with rowCount. */
  test?: (row: Row, option: string) => boolean
  /** One option at a time, such as for dates. */
  single?: boolean
}

type DataTableQuery = {
  search: string
  /** The picked options of each filter that is on. */
  filters: Record<string, string[]>
  sort: { column: string; direction: "asc" | "desc" } | null
  /** From 1. */
  page: number
  pageSize: number
}

/** The row on a phone. */
type DataTableItem = {
  media?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** At the end, such as an amount. */
  value?: React.ReactNode
  detail?: React.ReactNode
}

const defaultLabels = {
  search: "Search",
  filter: "Filter",
  sort: "Sort by",
  clearFilters: "Clear filters",
  clearFilter: (filter: string) => `Clear ${filter}`,
  columns: "Columns",
  showColumns: "Show columns",
  export: "Export",
  rows: "Rows",
  range: (from: string, to: string, total: string) => `${from}–${to} of ${total}`,
  results: (total: string) => `Show ${total}`,
  selected: (count: string) => `${count} selected`,
  clearSelection: "Clear selection",
  selectPage: "Select all on this page",
  selectRow: (row: string) => `Select ${row}`,
  actions: "Actions",
  rowActions: (row: string) => `Actions for ${row}`,
  loading: "Loading",
  emptyTitle: "Nothing here yet",
  emptyDescription: "",
  noResultsTitle: "Nothing found",
  noResultsDescription: "Try another word, or clear the filters.",
  close: "Close",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: (page: string) => `Page ${page}`,
  pageStatus: (page: string, count: string) => `Page ${page} of ${count}`,
}

type DataTableLabels = typeof defaultLabels

const tint =
  "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]"

function compare(a: Value, b: Value, collator: Intl.Collator) {
  if (typeof a === "string" && typeof b === "string")
    return collator.compare(a, b)
  return Number(a) - Number(b)
}

const isMissing = (value: Value) => value === null || value === undefined

/**
 * Rows to search, filter, sort, pick and export. In a narrow place, such as on
 * a phone, it shows them as a list instead. It does all of this itself for rows
 * that are already here. With rowCount your server does it: load the rows that
 * onQueryChange asks for.
 */
function DataTable<Row>({
  className,
  label,
  data,
  columns,
  getRowId,
  getRowLabel,
  renderItem,
  getSearchText,
  filters = [],
  rowActions,
  bulkActions,
  exportName,
  onExport,
  defaultSort = null,
  pageSizes = [10, 25, 50, 100],
  rowCount,
  onQueryChange,
  loading = false,
  locale = "en-US",
  labels: ownLabels,
  container,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** What the rows are, such as "Payments". */
  label: string
  data: Row[]
  /** Keep them outside your component, or in useMemo. */
  columns: DataTableColumn<Row>[]
  getRowId: (row: Row) => string
  /** What screen readers call a row. The first column's value by default. */
  getRowLabel?: (row: Row) => string
  renderItem: (row: Row) => DataTableItem
  /** Shows the search field, which looks in this text. */
  getSearchText?: (row: Row) => string
  filters?: DataTableFilter<Row>[]
  /** Items of a dropdown menu. */
  rowActions?: (row: Row) => React.ReactNode
  /** Small buttons for the picked rows. Lets people pick rows. */
  bulkActions?: (rows: Row[], clear: () => void) => React.ReactNode
  /** The name of the file. Lets people export the rows. */
  exportName?: string
  /** Exports in your own way, such as on the server. Gets the picked rows, or null for all. */
  onExport?: (rows: Row[] | null, query: DataTableQuery) => void
  defaultSort?: DataTableQuery["sort"]
  /** The first one is the default. */
  pageSizes?: number[]
  /** How many rows the server has for this query. */
  rowCount?: number
  onQueryChange?: (query: DataTableQuery) => void
  loading?: boolean
  /** The language of the numbers and of the order. */
  locale?: string
  labels?: Partial<DataTableLabels>
  /** Where the menus render. The end of the body by default. */
  container?: React.ComponentProps<typeof DropdownMenuContent>["container"]
}) {
  const labels = { ...defaultLabels, ...ownLabels }
  const numbers = new Intl.NumberFormat(locale)
  const isRemote = rowCount !== undefined
  const canSelect = Boolean(bulkActions)
  const canExport = Boolean(exportName || onExport)

  const [query, setQuery] = React.useState<DataTableQuery>({
    search: "",
    filters: {},
    sort: defaultSort,
    page: 1,
    pageSize: pageSizes[0],
  })
  const [hidden, setHidden] = React.useState(
    () => new Set(columns.filter((c) => c.hidden).map((c) => c.id))
  )
  const [selection, setSelection] = React.useState(() => new Map<string, Row>())

  const found = React.useMemo(() => {
    if (isRemote) return data
    const words = query.search.toLocaleLowerCase(locale).trim()
    const rows = data.filter(
      (row) =>
        (!words ||
          !getSearchText ||
          getSearchText(row).toLocaleLowerCase(locale).includes(words)) &&
        filters.every((filter) => {
          const picked = query.filters[filter.id]
          return (
            !picked?.length ||
            picked.some((option) => filter.test?.(row, option) ?? true)
          )
        })
    )
    const getValue = columns.find((c) => c.id === query.sort?.column)?.value
    if (!getValue) return rows
    const collator = new Intl.Collator(locale, { numeric: true })
    const sign = query.sort?.direction === "desc" ? -1 : 1
    return rows.sort((a, b) => {
      const [x, y] = [getValue(a), getValue(b)]
      // Rows without a value stay last in both directions.
      if (isMissing(x) || isMissing(y))
        return Number(isMissing(x)) - Number(isMissing(y))
      return sign * compare(x, y, collator)
    })
  }, [isRemote, data, query, columns, filters, getSearchText, locale])

  const total = rowCount ?? found.length
  const pageCount = Math.max(1, Math.ceil(total / query.pageSize))
  const page = Math.min(query.page, pageCount)
  const start = (page - 1) * query.pageSize
  const rows = isRemote ? data : found.slice(start, start + query.pageSize)

  const shown = columns.filter((c, index) => index === 0 || !hidden.has(c.id))
  const sortable = columns.filter((c) => c.value && c.sortable !== false)
  const activeFilters = filters.filter((f) => query.filters[f.id]?.length)
  const isFiltered = activeFilters.length > 0 || query.search.trim() !== ""

  // Rows that were removed from the data are not picked any more.
  const selectedRows = isRemote
    ? [...selection.values()]
    : data.filter((row) => selection.has(getRowId(row)))
  const isSelecting = selectedRows.length > 0
  const pickedOnPage = rows.filter((row) => selection.has(getRowId(row))).length

  const nameRow = (row: Row) =>
    getRowLabel?.(row) ?? String(columns[0].value?.(row) ?? getRowId(row))

  const clearSelection = () => setSelection(new Map())

  const update = (change: Partial<DataTableQuery>) => {
    const next = { ...query, page: 1, ...change }
    setQuery(next)
    // Nobody should change rows that they can no longer find.
    if (change.search !== undefined || change.filters) clearSelection()
    onQueryChange?.(next)
  }

  const setFilter = (id: string, options: string[]) => {
    const next = { ...query.filters, [id]: options }
    if (!options.length) delete next[id]
    update({ filters: next })
  }

  const clearFilters = () => update({ search: "", filters: {} })

  const sortBy = (column: DataTableColumn<Row>, canStop = true) => {
    const first = column.numeric ? "desc" : "asc"
    const now = query.sort?.column === column.id ? query.sort.direction : null
    const direction = !now ? first : first === "asc" ? "desc" : "asc"
    const stops = canStop && now !== null && now !== first
    update({ sort: stops ? null : { column: column.id, direction } })
  }

  const select = (picked: Row[], isOn: boolean) => {
    setSelection((selection) => {
      const next = new Map(selection)
      for (const row of picked) {
        if (isOn) next.set(getRowId(row), row)
        else next.delete(getRowId(row))
      }
      return next
    })
  }

  const exportRows = (picked: Row[] | null) => {
    if (onExport) return onExport(picked, query)
    const exported = shown.filter((column) => column.value)
    downloadCsv(exportName ?? label, [
      exported.map((column) => column.header),
      ...(picked ?? found).map((row) => exported.map((c) => c.value?.(row))),
    ])
  }

  const search = getSearchText && (
    <InputGroup className="h-10 gap-2 px-3 @2xl/data-table:h-8 @2xl/data-table:w-60">
      <InputGroupAddon className="[&>svg:not([class*='size-'])]:size-4">
        <IconPlaceholder
          hugeicons="Search01Icon"
          lucide="SearchIcon"
          tabler="IconSearch"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
          aria-hidden
        />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        enterKeyHint="search"
        aria-label={labels.search}
        placeholder={labels.search}
        value={query.search}
        onChange={(event) => update({ search: event.target.value })}
        className="font-medium pointer-fine:text-[15px] [&::-webkit-search-cancel-button]:hidden"
      />
    </InputGroup>
  )

  const isEmpty = !loading && rows.length === 0
  const placeholders = Array.from(
    { length: Math.min(rows.length || 5, query.pageSize) },
    (_, index) => index
  )
  const paging = {
    page,
    count: pageCount,
    locale,
    onPageChange: (next: number) => update({ page: next }),
    previousLabel: labels.previousPage,
    nextLabel: labels.nextPage,
    formatPage: (n: number) => labels.page(numbers.format(n)),
    formatStatus: (n: number, count: number) =>
      labels.pageStatus(numbers.format(n), numbers.format(count)),
  }

  return (
    <div
      data-slot="data-table"
      role="region"
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn("@container/data-table min-w-0", className)}
      {...props}
    >
      <div className="mb-4 hidden flex-wrap items-center gap-2 @2xl/data-table:flex">
        {search}
        {filters.map((filter) => (
          <FilterPill
            key={filter.id}
            filter={filter}
            picked={query.filters[filter.id] ?? []}
            onChange={(options) => setFilter(filter.id, options)}
            clearLabel={labels.clearFilter(filter.label)}
            formatCount={numbers.format}
            container={container}
          />
        ))}
        {activeFilters.length > 0 && (
          <Button type="button" size="sm" variant="ghost" onClick={clearFilters}>
            {labels.clearFilters}
          </Button>
        )}
        <div className="ms-auto flex gap-2">
          {columns.length > 1 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" size="sm" variant="secondary">
                  <IconPlaceholder
                    hugeicons="LayoutThreeColumnIcon"
                    lucide="Columns3Icon"
                    tabler="IconColumns3"
                    phosphor="ColumnsIcon"
                    remixicon="RiLayoutColumnLine"
                    aria-hidden
                  />
                  {labels.columns}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" container={container}>
                <DropdownMenuLabel>{labels.showColumns}</DropdownMenuLabel>
                {columns.map((column, index) => (
                  <CheckRow
                    key={column.id}
                    disabled={index === 0}
                    checked={index === 0 || !hidden.has(column.id)}
                    onCheckedChange={(checked) => {
                      const next = new Set(hidden)
                      if (checked) next.delete(column.id)
                      else next.add(column.id)
                      setHidden(next)
                    }}
                  >
                    {column.header}
                  </CheckRow>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {canExport && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={loading || total === 0}
              onClick={() => exportRows(null)}
            >
              <DownloadGlyph />
              {labels.export}
            </Button>
          )}
        </div>
      </div>

      {(search || filters.length > 0 || sortable.length > 0) && (
        <div className="mb-3 flex items-center gap-2 @2xl/data-table:hidden">
          {search}
          {(filters.length > 0 || sortable.length > 0) && (
            <FilterSheet
              title={labels.filter}
              count={activeFilters.length}
              formatCount={numbers.format}
              closeLabel={labels.close}
              container={container}
              footer={
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={!isFiltered}
                    onClick={clearFilters}
                  >
                    {labels.clearFilters}
                  </Button>
                  <DialogClose asChild>
                    <Button type="button">
                      {labels.results(numbers.format(total))}
                    </Button>
                  </DialogClose>
                </>
              }
            >
              {filters.map((filter) => {
                const picked = query.filters[filter.id] ?? []
                const options = filter.options.map((option) => (
                  <ToggleGroupItem key={option.value} value={option.value}>
                    {option.label}
                  </ToggleGroupItem>
                ))
                return (
                  <SheetSection key={filter.id} label={filter.label}>
                    {filter.single ? (
                      <ToggleGroup
                        type="single"
                        size="sm"
                        aria-label={filter.label}
                        value={picked[0] ?? ""}
                        onValueChange={(option) =>
                          setFilter(filter.id, option ? [option] : [])
                        }
                      >
                        {options}
                      </ToggleGroup>
                    ) : (
                      <ToggleGroup
                        type="multiple"
                        size="sm"
                        aria-label={filter.label}
                        value={picked}
                        onValueChange={(next) => setFilter(filter.id, next)}
                      >
                        {options}
                      </ToggleGroup>
                    )}
                  </SheetSection>
                )
              })}
              {sortable.length > 0 && (
                <SheetSection label={labels.sort}>
                  <ToggleGroup
                    type="single"
                    size="sm"
                    aria-label={labels.sort}
                    value={query.sort?.column ?? ""}
                    // Pressing the one that is on turns the order around.
                    onValueChange={(id) => {
                      const column = sortable.find(
                        (c) => c.id === (id || query.sort?.column)
                      )
                      if (column) sortBy(column, false)
                    }}
                  >
                    {sortable.map((column) => (
                      <ToggleGroupItem key={column.id} value={column.id}>
                        {column.header}
                        {query.sort?.column === column.id && (
                          <IconPlaceholder
                            hugeicons="ArrowUp02Icon"
                            lucide="ArrowUpIcon"
                            tabler="IconArrowUp"
                            phosphor="ArrowUpIcon"
                            remixicon="RiArrowUpLine"
                            aria-hidden
                            className={cn(
                              "transition-[rotate] duration-200 motion-reduce:transition-none",
                              query.sort.direction === "desc" && "rotate-180"
                            )}
                          />
                        )}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </SheetSection>
              )}
            </FilterSheet>
          )}
        </div>
      )}

      <Card className="[--card-space:0.5rem]">
        {isEmpty ? (
          <Empty className="py-14">
            <EmptyMedia className="size-12 [&_svg:not([class*='size-'])]:size-6">
              <IconPlaceholder
                hugeicons="Search01Icon"
                lucide="SearchIcon"
                tabler="IconSearch"
                phosphor="MagnifyingGlassIcon"
                remixicon="RiSearchLine"
              />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>
                {isFiltered ? labels.noResultsTitle : labels.emptyTitle}
              </EmptyTitle>
              <EmptyDescription>
                {isFiltered
                  ? labels.noResultsDescription
                  : labels.emptyDescription}
              </EmptyDescription>
            </EmptyHeader>
            {isFiltered && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={clearFilters}
              >
                {labels.clearFilters}
              </Button>
            )}
          </Empty>
        ) : (
          <>
            <div className="hidden min-w-0 @2xl/data-table:block">
              <Table aria-label={label} className="border-spacing-y-0.5">
                <TableHeader>
                  <TableRow>
                    {canSelect && (
                      <th scope="col" className="w-px ps-3 pe-1 leading-none">
                        <Checkbox
                          aria-label={labels.selectPage}
                          disabled={loading}
                          checked={
                            pickedOnPage === 0
                              ? false
                              : pickedOnPage === rows.length || "indeterminate"
                          }
                          onCheckedChange={(checked) =>
                            select(rows, checked === true)
                          }
                        />
                      </th>
                    )}
                    {shown.map((column) => (
                      <TableHead
                        key={column.id}
                        numeric={column.numeric}
                        sort={
                          query.sort?.column === column.id &&
                          query.sort.direction
                        }
                        onSort={
                          sortable.includes(column)
                            ? () => sortBy(column)
                            : undefined
                        }
                      >
                        {column.header}
                      </TableHead>
                    ))}
                    {rowActions && (
                      <th scope="col" className="w-px">
                        <span className="sr-only">{labels.actions}</span>
                      </th>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading
                    ? placeholders.map((index) => (
                        <tr key={index} aria-hidden>
                          {canSelect && (
                            <td className="w-px ps-3 pe-1">
                              <Skeleton className="size-[22px] rounded-[7px]" />
                            </td>
                          )}
                          {shown.map((column) => (
                            <TableCell
                              key={column.id}
                              numeric={column.numeric}
                              className={cn("h-15", column.className)}
                            >
                              <span
                                className={cn(
                                  "flex",
                                  column.numeric && "justify-end"
                                )}
                              >
                                {column.skeleton ?? (
                                  <Skeleton variant="text" className="w-16" />
                                )}
                              </span>
                            </TableCell>
                          ))}
                          {rowActions && <td className="w-px" />}
                        </tr>
                      ))
                    : rows.map((row) => {
                        const id = getRowId(row)
                        return (
                          <TableRow key={id} selected={selection.has(id)}>
                            {canSelect && (
                              <td className="w-px ps-3 pe-1 leading-none">
                                <Checkbox
                                  aria-label={labels.selectRow(nameRow(row))}
                                  checked={selection.has(id)}
                                  onCheckedChange={(checked) =>
                                    select([row], checked === true)
                                  }
                                />
                              </td>
                            )}
                            {shown.map((column) => (
                              <TableCell
                                key={column.id}
                                numeric={column.numeric}
                                className={cn("h-15", column.className)}
                              >
                                {column.cell(row)}
                              </TableCell>
                            ))}
                            {rowActions && (
                              <td className="w-px pe-3 leading-none">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      type="button"
                                      size="icon-sm"
                                      variant="ghost"
                                      aria-label={labels.rowActions(
                                        nameRow(row)
                                      )}
                                    >
                                      <IconPlaceholder
                                        hugeicons="MoreHorizontalIcon"
                                        lucide="EllipsisIcon"
                                        tabler="IconDots"
                                        phosphor="DotsThreeIcon"
                                        remixicon="RiMoreLine"
                                        aria-hidden
                                      />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent
                                    align="end"
                                    container={container}
                                  >
                                    {rowActions(row)}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                            )}
                          </TableRow>
                        )
                      })}
                </TableBody>
              </Table>
            </div>
            <ul
              aria-label={label}
              className="flex flex-col gap-0.5 px-2 @2xl/data-table:hidden"
            >
              {loading
                ? placeholders.map((index) => (
                    <li
                      key={index}
                      aria-hidden
                      className="flex h-15 items-center gap-3 px-3"
                    >
                      <Skeleton className="size-9 rounded-full" />
                      <span className="flex flex-1 flex-col text-[13px]/5">
                        <Skeleton variant="text" className="w-28" />
                        <Skeleton variant="text" className="w-20" />
                      </span>
                      <Skeleton variant="text" className="w-14" />
                    </li>
                  ))
                : rows.map((row) => {
                    const id = getRowId(row)
                    return (
                      <ListRow
                        key={id}
                        item={renderItem(row)}
                        canSelect={canSelect}
                        isSelecting={isSelecting}
                        selected={selection.has(id)}
                        onSelectedChange={(isOn) => select([row], isOn)}
                        selectLabel={labels.selectRow(nameRow(row))}
                        actions={rowActions?.(row)}
                        actionsLabel={labels.rowActions(nameRow(row))}
                        container={container}
                      />
                    )
                  })}
            </ul>
          </>
        )}
      </Card>

      {!isEmpty && (
        <>
          <div className="mt-4 hidden min-h-10 items-center gap-4 ps-5 text-[13px]/[18px] font-medium text-muted-foreground tabular-nums @2xl/data-table:flex">
            {!loading && (
              <span>
                {labels.range(
                  numbers.format(start + 1),
                  numbers.format(start + rows.length),
                  numbers.format(total)
                )}
              </span>
            )}
            {pageSizes.length > 1 && (
              <span className="flex items-center gap-2">
                {labels.rows}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label={`${labels.rows}: ${numbers.format(query.pageSize)}`}
                    className={pillClasses}
                  >
                    {numbers.format(query.pageSize)}
                    <ChevronGlyph />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="min-w-28" container={container}>
                    <DropdownMenuRadioGroup
                      value={String(query.pageSize)}
                      onValueChange={(size) =>
                        update({ pageSize: Number(size) })
                      }
                    >
                      {pageSizes.map((size) => (
                        <DropdownMenuRadioItem key={size} value={String(size)}>
                          {numbers.format(size)}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </span>
            )}
            <Pagination className="ms-auto text-foreground" {...paging} />
          </div>
          <Pagination
            className="mt-3 px-2 @2xl/data-table:hidden"
            compact
            {...paging}
          />
        </>
      )}

      {canSelect && (
        <SelectionBar
          count={selectedRows.length}
          text={(count) => labels.selected(numbers.format(count))}
          clearLabel={labels.clearSelection}
          onClear={clearSelection}
        >
          {canExport && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => exportRows(selectedRows)}
              className="@max-2xl/data-table:w-8 @max-2xl/data-table:bg-transparent @max-2xl/data-table:px-0"
            >
              <DownloadGlyph />
              <span className="@max-2xl/data-table:sr-only">
                {labels.export}
              </span>
            </Button>
          )}
          {bulkActions?.(selectedRows, clearSelection)}
        </SelectionBar>
      )}
    </div>
  )
}

const pillClasses = cn(
  buttonVariants({ variant: "secondary", size: "sm" }),
  "gap-1 ps-3 pe-2 [&_svg:not([class*='size-'])]:text-muted-foreground"
)

const ChevronGlyph = () => (
  <IconPlaceholder
    hugeicons="ArrowDown01Icon"
    lucide="ChevronDownIcon"
    tabler="IconChevronDown"
    phosphor="CaretDownIcon"
    remixicon="RiArrowDownSLine"
    aria-hidden
  />
)

const CloseGlyph = () => (
  <IconPlaceholder
    hugeicons="Cancel01Icon"
    lucide="XIcon"
    tabler="IconX"
    phosphor="XIcon"
    remixicon="RiCloseLine"
    aria-hidden
  />
)

const DownloadGlyph = () => (
  <IconPlaceholder
    hugeicons="Download04Icon"
    lucide="DownloadIcon"
    tabler="IconDownload"
    phosphor="DownloadSimpleIcon"
    remixicon="RiDownloadLine"
    aria-hidden
  />
)

/** Stays open, so people can check more than one. */
function CheckRow({
  checked,
  onCheckedChange,
  children,
  ...props
}: Omit<React.ComponentProps<typeof DropdownMenuItem>, "onSelect"> & {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <DropdownMenuItem
      role="menuitemcheckbox"
      aria-checked={checked}
      onSelect={(event) => {
        event.preventDefault()
        onCheckedChange(!checked)
      }}
      {...props}
    >
      <Checkbox
        checked={checked}
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none"
      />
      {children}
    </DropdownMenuItem>
  )
}

function FilterPill<Row>({
  filter,
  picked,
  onChange,
  clearLabel,
  formatCount,
  container,
}: {
  filter: DataTableFilter<Row>
  picked: string[]
  onChange: (options: string[]) => void
  clearLabel: string
  formatCount: (count: number) => string
  container?: React.ComponentProps<typeof DropdownMenuContent>["container"]
}) {
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const isOn = picked.length > 0
  const value =
    picked.length === 1
      ? filter.options.find((option) => option.value === picked[0])?.label
      : formatCount(picked.length)

  return (
    <div data-slot="data-table-filter" className="relative flex">
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
          className={cn(
            pillClasses,
            isOn && [
              tint,
              "pe-8 text-[color:var(--primary-tint-foreground,var(--primary))] hover:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_26%,transparent))]",
            ]
          )}
        >
          {isOn ? `${filter.label}: ${value}` : filter.label}
          {!isOn && <ChevronGlyph />}
        </DropdownMenuTrigger>
        <DropdownMenuContent container={container}>
          {filter.single ? (
            <DropdownMenuRadioGroup
              value={picked[0] ?? ""}
              onValueChange={(option) => onChange([option])}
            >
              {filter.options.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          ) : (
            filter.options.map((option) => (
              <CheckRow
                key={option.value}
                checked={picked.includes(option.value)}
                onCheckedChange={(checked) =>
                  onChange(
                    checked
                      ? [...picked, option.value]
                      : picked.filter((value) => value !== option.value)
                  )
                }
              >
                {option.label}
              </CheckRow>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {isOn && (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            onChange([])
            triggerRef.current?.focus()
          }}
          className="absolute end-1 top-1 flex size-6 cursor-pointer items-center justify-center rounded-full text-[color:var(--primary-tint-foreground,var(--primary))] outline-ring transition-opacity duration-150 hover:opacity-70 focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-end-2 pointer-coarse:after:start-0 [&_svg]:size-4"
        >
          <CloseGlyph />
        </button>
      )}
    </div>
  )
}

/** The filters and the order, for phones. */
function FilterSheet({
  title,
  count,
  formatCount,
  closeLabel,
  footer,
  container,
  children,
}: {
  title: string
  count: number
  formatCount: (count: number) => string
  closeLabel: string
  footer: React.ReactNode
  container?: React.ComponentProps<typeof DropdownMenuContent>["container"]
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        aria-haspopup="dialog"
        aria-label={count > 0 ? `${title}, ${formatCount(count)}` : undefined}
        onClick={() => setOpen(true)}
        className={cn(
          "h-10",
          count > 0 && [
            tint,
            "text-[color:var(--primary-tint-foreground,var(--primary))]",
          ]
        )}
      >
        <IconPlaceholder
          hugeicons="FilterHorizontalIcon"
          lucide="ListFilterIcon"
          tabler="IconFilter2"
          phosphor="FunnelSimpleIcon"
          remixicon="RiFilter3Line"
          aria-hidden
        />
        {count > 0 ? formatCount(count) : title}
      </Button>
      <DialogContent
        container={container}
        closeLabel={closeLabel}
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <DialogBody className="gap-6">{children}</DialogBody>
        <DialogFooter>{footer}</DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SheetSection({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <span
        aria-hidden
        className="text-[13px]/[18px] font-bold text-muted-foreground"
      >
        {label}
      </span>
      {children}
    </div>
  )
}

const longPress = 450 // ms

/**
 * One row on a phone. A tap opens its actions. The picture picks the row, and so
 * does a long press anywhere on it. From then on every tap picks.
 */
function ListRow({
  item,
  canSelect,
  isSelecting,
  selected,
  onSelectedChange,
  selectLabel,
  actions,
  actionsLabel,
  container,
}: {
  item: DataTableItem
  canSelect: boolean
  isSelecting: boolean
  selected: boolean
  onSelectedChange: (selected: boolean) => void
  selectLabel: string
  actions?: React.ReactNode
  actionsLabel: string
  container?: React.ComponentProps<typeof DropdownMenuContent>["container"]
}) {
  const [isMenuOpen, setMenuOpen] = React.useState(false)
  const timer = React.useRef(0)
  const wasLong = React.useRef(false)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const stop = () => clearTimeout(timer.current)
  const showsMedia = Boolean(item.media) && !isSelecting
  const overlay =
    "absolute inset-0 cursor-pointer rounded-[var(--radius-row,18px)] outline-hidden inset-ring-ring transition-colors duration-200 focus-visible:inset-ring-2 active:bg-accent/50 active:duration-0"

  return (
    <li
      data-slot="data-table-item"
      className={cn(
        "relative flex h-15 items-center gap-3 rounded-[var(--radius-row,18px)] px-3 transition-colors duration-150 select-none [-webkit-touch-callout:none]",
        selected && tint
      )}
      onPointerDown={(event) => {
        wasLong.current = false
        if (!canSelect || isSelecting || event.pointerType === "mouse") return
        timer.current = window.setTimeout(() => {
          wasLong.current = true
          onSelectedChange(true)
        }, longPress)
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onContextMenu={(event) => {
        if (wasLong.current) event.preventDefault()
      }}
      // The finger that picked the row must not also press what is under it.
      onClickCapture={(event) => {
        if (!wasLong.current) return
        wasLong.current = false
        event.preventDefault()
        event.stopPropagation()
      }}
    >
      {isSelecting ? (
        <span
          className={overlay}
          onClick={() => onSelectedChange(!selected)}
        />
      ) : (
        actions && (
          <DropdownMenu open={isMenuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger
              aria-label={actionsLabel}
              className={overlay}
              // It would open as soon as a finger touches it, even to scroll.
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => setMenuOpen(true)}
            />
            <DropdownMenuContent align="end" container={container}>
              {actions}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      )}
      {(item.media || isSelecting) && (
        <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full outline-offset-2 outline-ring has-focus-visible:outline-2">
          {canSelect && (
            // Always the same element, so it keeps the focus when it appears.
            <Checkbox
              aria-label={selectLabel}
              checked={selected}
              onCheckedChange={(checked) => onSelectedChange(checked === true)}
              className={cn(
                "outline-hidden!",
                showsMedia && "absolute inset-0 size-full! opacity-0"
              )}
            />
          )}
          {showsMedia && (
            <span aria-hidden className="pointer-events-none flex">
              {item.media}
            </span>
          )}
        </span>
      )}
      <span className="pointer-events-none relative flex min-w-0 flex-1 flex-col">
        <span className="truncate text-base/5 font-semibold">{item.title}</span>
        {item.description && (
          <span className="truncate text-[13px]/[18px] font-medium text-muted-foreground">
            {item.description}
          </span>
        )}
      </span>
      {(item.value || item.detail) && (
        <span className="pointer-events-none relative flex shrink-0 flex-col items-end gap-0.5 text-[15px]/5 font-semibold tabular-nums">
          <span>{item.value}</span>
          {item.detail}
        </span>
      )}
    </li>
  )
}

/**
 * Comes up when rows are picked. It stays at the bottom of the screen while the
 * table is longer than that.
 */
function SelectionBar({
  count,
  text,
  clearLabel,
  onClear,
  children,
}: {
  count: number
  text: (count: number) => string
  clearLabel: string
  onClear: () => void
  children: React.ReactNode
}) {
  const isOpen = count > 0
  // Keeps the last number while the bar goes away.
  const [last, setLast] = React.useState(count)
  if (isOpen && last !== count) setLast(count)

  return (
    <div
      data-slot="data-table-selection"
      data-state={isOpen ? "open" : "closed"}
      className={cn(
        "group/selection sticky bottom-[calc(0.75rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] z-10 flex h-0 items-end justify-center transition-[height] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none",
        isOpen ? "h-18" : "pointer-events-none"
      )}
    >
      <span role="status" className="sr-only">
        {isOpen ? text(count) : ""}
      </span>
      <div
        inert={!isOpen}
        className={cn(
          popoverColors,
          "flex h-14 w-full items-center gap-1 rounded-full bg-popover px-3 text-popover-foreground [backdrop-filter:var(--glass,none)] shadow-[0_0_20px_var(--popover-shadow,rgb(0_0_0/0.12)),inset_0_1px_0_var(--glass-edge,transparent),inset_0_0_0_1px_var(--glass-rim,transparent)] @2xl/data-table:max-w-140 @2xl/data-table:gap-2",
          "transition-[opacity,translate,visibility] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-data-[state=closed]/selection:invisible group-data-[state=closed]/selection:translate-y-3 group-data-[state=closed]/selection:opacity-0 group-data-[state=closed]/selection:duration-150 motion-reduce:translate-y-0!"
        )}
      >
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={clearLabel}
          onClick={onClear}
        >
          <CloseGlyph />
        </Button>
        <span
          aria-hidden
          className="min-w-0 flex-1 truncate text-[15px]/5 font-bold tabular-nums"
        >
          {text(last)}
        </span>
        {children}
      </div>
    </div>
  )
}

export {
  DataTable,
  type DataTableColumn,
  type DataTableFilter,
  type DataTableItem,
  type DataTableLabels,
  type DataTableQuery,
}
