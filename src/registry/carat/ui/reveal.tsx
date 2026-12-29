"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Makes room for its children and takes it away again. It never measures them,
 * so they may change size on the way, and it turns around when it is stopped
 * halfway. What is closed is not in the page.
 */
function Reveal({
  as: Comp = "div",
  open,
  appear = false,
  horizontal = false,
  onClosed,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  as?: "div" | "li"
  open: boolean
  /** Also moves when it is there for the first time. */
  appear?: boolean
  /** Changes its width, for something in a row. */
  horizontal?: boolean
  /** Once nothing of it is left to see. */
  onClosed?: () => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [isMounted, setMounted] = React.useState(open)
  // What a page starts with is there at once. What comes later moves in.
  const [moves, setMoves] = React.useState(appear)
  if (open && !isMounted) {
    setMounted(true)
    setMoves(true)
  }

  const closed = React.useEffectEvent(() => {
    setMounted(false)
    onClosed?.()
  })

  React.useEffect(() => {
    if (open || !isMounted) return
    let isStale = false
    // There are none when people prefer less motion, or cannot see it.
    const moving = ref.current?.getAnimations() ?? []
    Promise.allSettled(moving.map(({ finished }) => finished)).then(() => {
      if (!isStale) closed()
    })
    return () => {
      isStale = true
    }
  }, [open, isMounted])

  if (!isMounted) return null

  // Both have the props that are used here.
  const Element = Comp as "div"
  return (
    <Element
      ref={ref}
      data-slot="reveal"
      inert={!open}
      className={cn(
        "grid min-w-0 duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        horizontal
          ? [
              "transition-[grid-template-columns,opacity]",
              open ? "grid-cols-[1fr]" : "grid-cols-[0fr]",
              moves && "starting:grid-cols-[0fr]",
            ]
          : [
              "w-full grid-cols-[minmax(0,1fr)] transition-[grid-template-rows,opacity]",
              open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              moves && "starting:grid-rows-[0fr]",
            ],
        !open && "opacity-0",
        moves && "starting:opacity-0",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "min-h-0 min-w-0",
          horizontal ? "overflow-x-clip" : "overflow-y-clip"
        )}
      >
        {children}
      </div>
    </Element>
  )
}

type Entry = {
  key: string | null
  element: React.ReactElement
  open: boolean
  appear: boolean
}

const EntryContext = React.createContext<
  Pick<React.ComponentProps<typeof Reveal>, "open" | "appear" | "onClosed">
>({ open: true })

/** The new entries, with those that are on their way out in their old place. */
function mergeEntries(before: Entry[], elements: React.ReactElement[]) {
  const old = new Set(before.map(({ key }) => key))
  const now = new Set(elements.map(({ key }) => key))
  const merged: Entry[] = elements.map((element) => ({
    key: element.key,
    element,
    open: true,
    appear: !old.has(element.key),
  }))
  let previous: string | null = null
  for (const entry of before) {
    if (!now.has(entry.key)) {
      const place = merged.findIndex(({ key }) => key === previous) + 1
      merged.splice(place, 0, { ...entry, open: false })
    }
    previous = entry.key
  }
  return merged
}

const getElements = (children: React.ReactNode) =>
  React.Children.toArray(children).filter((child) =>
    React.isValidElement(child)
  )

/**
 * Keeps an item that was taken out until it has closed. Each child needs a key
 * and a RevealItem inside.
 */
function RevealList({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState(() => ({
    children,
    entries: getElements(children).map((element): Entry => ({
      key: element.key,
      element,
      open: true,
      appear: false,
    })),
  }))
  if (children !== state.children)
    setState({
      children,
      entries: mergeEntries(state.entries, getElements(children)),
    })

  const remove = (key: string | null) =>
    setState((state) => ({
      ...state,
      entries: state.entries.filter((entry) => entry.open || entry.key !== key),
    }))

  return state.entries.map(({ key, element, open, appear }) => (
    <EntryContext
      key={key}
      value={{ open, appear, onClosed: () => remove(key) }}
    >
      {element}
    </EntryContext>
  ))
}

function RevealItem(
  props: Omit<React.ComponentProps<typeof Reveal>, "open" | "onClosed">
) {
  return <Reveal {...React.useContext(EntryContext)} {...props} />
}

export { Reveal, RevealItem, RevealList }
