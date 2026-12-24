"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type AmountVisibilityValue = {
  hidden: boolean
  setHidden: (hidden: boolean) => void
}

const AmountVisibilityContext = React.createContext<AmountVisibilityValue>({
  hidden: false,
  setHidden: () => {},
})

/** Tells if the amounts are hidden, for parts of your own. */
function useAmountVisibility() {
  return React.useContext(AmountVisibilityContext)
}

/**
 * Lets people hide every amount inside at once, for when someone can see their
 * screen. A Balance has the button for it.
 */
function AmountVisibility({
  hidden,
  defaultHidden = false,
  onHiddenChange,
  children,
}: {
  hidden?: boolean
  /** Save what people choose, and pass it here. */
  defaultHidden?: boolean
  onHiddenChange?: (hidden: boolean) => void
  children: React.ReactNode
}) {
  const [ownHidden, setOwnHidden] = React.useState(defaultHidden)

  const context = React.useMemo(
    () => ({
      hidden: hidden ?? ownHidden,
      setHidden: (next: boolean) => {
        setOwnHidden(next)
        onHiddenChange?.(next)
      },
    }),
    [hidden, ownHidden, onHiddenChange]
  )

  return (
    <AmountVisibilityContext.Provider value={context}>
      {children}
    </AmountVisibilityContext.Provider>
  )
}

/**
 * An amount that belongs to the person. While hidden it is not in the page at
 * all, and always as many dots, so they do not tell how large it is.
 */
function PrivateAmount({
  className,
  hiddenLabel = "Hidden",
  children,
  ...props
}: React.ComponentProps<"span"> & {
  /** What a screen reader says instead. */
  hiddenLabel?: string
}) {
  const { hidden } = useAmountVisibility()

  return (
    <span
      data-slot="private-amount"
      data-hidden={hidden || undefined}
      className={cn(hidden && "text-muted-foreground", className)}
      {...props}
    >
      {hidden ? (
        <>
          <span aria-hidden>••••</span>
          <span className="sr-only">{hiddenLabel}</span>
        </>
      ) : (
        children
      )}
    </span>
  )
}

export { AmountVisibility, PrivateAmount, useAmountVisibility }
