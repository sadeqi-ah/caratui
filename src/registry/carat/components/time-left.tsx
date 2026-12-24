"use client"

import * as React from "react"

const subscribe = (update: () => void) => {
  const timer = setInterval(update, 250)
  return () => clearInterval(timer)
}

/** Whole seconds until a time in milliseconds. Null when there is no end. */
function useTimeLeft(until?: number) {
  return React.useSyncExternalStore(
    subscribe,
    () =>
      until === undefined
        ? null
        : Math.max(0, Math.ceil((until - Date.now()) / 1000)),
    () => null
  )
}

/** Counts down in minutes and seconds, such as "4:32". */
function TimeLeft({
  until,
  endedLabel = "Ended",
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  /** In milliseconds, like Date.now(). */
  until: number
  endedLabel?: React.ReactNode
}) {
  const left = useTimeLeft(until)

  return (
    <span data-slot="time-left" className="tabular-nums" {...props}>
      {left === 0
        ? endedLabel
        : left !== null &&
          `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
    </span>
  )
}

export { TimeLeft, useTimeLeft }
