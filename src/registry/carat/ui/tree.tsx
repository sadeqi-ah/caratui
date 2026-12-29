"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Reveal } from "@/registry/carat/ui/reveal"

type TreeItem = {
  id: string
  label: string
  /** Makes it a folder, also when it is empty. */
  children?: TreeItem[]
  /** A folder or a file by default. */
  icon?: React.ReactNode
}

type Row = {
  item: TreeItem
  level: number
  /** The id of the folder it is in. */
  parent: string | null
  /** Its place in the folder, from 1, and how many there are. */
  place: number
  count: number
}

/** The rows that can be seen, from top to bottom. */
function getRows(
  items: TreeItem[],
  expanded: string[],
  level = 1,
  parent: string | null = null
): Row[] {
  return items.flatMap((item, i) => [
    { item, level, parent, place: i + 1, count: items.length },
    ...(item.children && expanded.includes(item.id)
      ? getRows(item.children, expanded, level + 1, item.id)
      : []),
  ])
}

/**
 * Folders in folders. Pressing a folder opens it, and pressing anything else
 * picks it. Name it with an aria-label.
 */
function Tree({
  className,
  items,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  ...props
}: Omit<React.ComponentProps<"ul">, "children" | "defaultValue"> & {
  items: TreeItem[]
  /** The id of the picked one. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  /** The ids of the open folders. */
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (expanded: string[]) => void
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = valueProp === undefined ? ownValue : valueProp
  const [ownExpanded, setOwnExpanded] = React.useState(defaultExpanded)
  const expanded = expandedProp ?? ownExpanded
  const [focused, setFocused] = React.useState<string | null>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  // Letters typed one after another are the start of a name.
  const typed = React.useRef({ text: "", time: 0 })

  const rows = getRows(items, expanded)
  const has = (id: string | null) => rows.some((row) => row.item.id === id)
  // Tab goes to this row only. The arrow keys go to the others.
  const current = has(focused) ? focused : has(value) ? value : rows[0]?.item.id

  const toggle = (id: string) => {
    const next = expanded.includes(id)
      ? expanded.filter((other) => other !== id)
      : [...expanded, id]
    setOwnExpanded(next)
    onExpandedChange?.(next)
  }

  const press = (item: TreeItem) => {
    if (item.children) return toggle(item.id)
    if (item.id === value) return
    setOwnValue(item.id)
    onValueChange?.(item.id)
  }

  const goTo = (index: number) => {
    // Without those in a folder that is closing.
    listRef.current
      ?.querySelectorAll<HTMLElement>("[role=treeitem]:not([inert] *)")
      [index]?.focus()
  }

  const onKeyDown = (
    event: React.KeyboardEvent,
    { item, parent }: Row,
    index: number
  ) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const isOpen = expanded.includes(item.id)
    const key = isRtl
      ? ({ ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" }[event.key] ??
        event.key)
      : event.key

    if (key === "ArrowDown") goTo(index + 1)
    else if (key === "ArrowUp") goTo(index - 1)
    else if (key === "Home") goTo(0)
    else if (key === "End") goTo(rows.length - 1)
    else if (key === "Enter" || key === " ") press(item)
    else if (key === "ArrowRight") {
      if (item.children && !isOpen) toggle(item.id)
      else if (item.children?.length) goTo(index + 1)
    } else if (key === "ArrowLeft") {
      if (item.children && isOpen) toggle(item.id)
      else if (parent) goTo(rows.findIndex((row) => row.item.id === parent))
    } else if (key.length === 1) {
      const isNew = event.timeStamp - typed.current.time > 600
      const text = (isNew ? "" : typed.current.text) + key.toLowerCase()
      typed.current = { text, time: event.timeStamp }
      // One letter looks for the next name, more stay with the one they fit.
      const from = text.length === 1 ? index + 1 : index
      const next = rows.findIndex((_, i) =>
        rows[(from + i) % rows.length].item.label.toLowerCase().startsWith(text)
      )
      if (next >= 0) goTo((from + next) % rows.length)
    } else return
    event.preventDefault()
  }

  const renderItems = (
    items: TreeItem[],
    level: number,
    parent: string | null
  ): React.ReactNode =>
    items.map((item, i) => {
      const row = { item, level, parent, place: i + 1, count: items.length }
      const isFolder = item.children !== undefined
      const isOpen = isFolder && expanded.includes(item.id)
      const isPicked = item.id === value
      return (
        <li key={item.id} role="none" className="flex min-w-0 flex-col">
          <div
            role="treeitem"
            data-slot="tree-item"
            aria-level={level}
            aria-posinset={row.place}
            aria-setsize={row.count}
            aria-expanded={isFolder ? isOpen : undefined}
            aria-selected={isPicked}
            tabIndex={item.id === current ? 0 : -1}
            onFocus={() => setFocused(item.id)}
            onClick={() => press(item)}
            onKeyDown={(event) => onKeyDown(event, row, rows.findIndex((other) => other.item === item))}
            style={{ paddingInlineStart: `${0.5 + (level - 1) * 1.5}rem` }}
            className={cn(
              "flex min-h-9 min-w-0 cursor-pointer items-center gap-2 rounded-[calc(var(--radius-row,18px)-4px)] pe-3 text-base/5 font-semibold inset-ring-ring outline-hidden transition-colors duration-150 select-none focus-visible:inset-ring-2 pointer-coarse:min-h-11",
              "[&_svg]:size-5 [&_svg]:shrink-0",
              isPicked
                ? "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]"
                : "hover:bg-accent/60 [&_svg]:text-muted-foreground"
            )}
          >
            <span aria-hidden className="flex size-4 shrink-0">
              {isFolder && (
                <IconPlaceholder
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  tabler="IconChevronRight"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  className={cn(
                    "size-4! transition-[rotate] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none rtl:-scale-x-100",
                    isOpen && "rotate-90 rtl:-rotate-90"
                  )}
                />
              )}
            </span>
            {item.icon ??
              (isFolder ? (
                <IconPlaceholder
                  hugeicons="Folder01Icon"
                  lucide="FolderIcon"
                  tabler="IconFolder"
                  phosphor="FolderIcon"
                  remixicon="RiFolderLine"
                  aria-hidden
                />
              ) : (
                <IconPlaceholder
                  hugeicons="File02Icon"
                  lucide="FileTextIcon"
                  tabler="IconFileText"
                  phosphor="FileTextIcon"
                  remixicon="RiFileTextLine"
                  aria-hidden
                />
              ))}
            <span dir="auto" className="min-w-0 truncate">
              {item.label}
            </span>
          </div>
          {item.children && item.children.length > 0 && (
            <Reveal open={isOpen}>
              <ul role="group" className="flex min-w-0 flex-col gap-0.5 pt-0.5">
                {renderItems(item.children, level + 1, item.id)}
              </ul>
            </Reveal>
          )}
        </li>
      )
    })

  return (
    <ul
      ref={listRef}
      role="tree"
      data-slot="tree"
      className={cn("flex w-full min-w-0 flex-col gap-0.5", className)}
      {...props}
    >
      {renderItems(items, 1, null)}
    </ul>
  )
}

export { Tree, type TreeItem }
