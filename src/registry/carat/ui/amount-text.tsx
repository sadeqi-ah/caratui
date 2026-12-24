import * as React from "react"

import { cn } from "@/lib/utils"
import { formatAmount } from "@/registry/carat/lib/amount"

/**
 * A large amount to read. The number gets smaller instead of breaking, since
 * half of a number on one line reads as another amount. Only the symbol may
 * move to the next line. Its size follows the nearest parent with the class
 * `@container`.
 */
function AmountText({
  className,
  style,
  value,
  symbol,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  /** Digits and a point, such as "1204.5", with a sign in front if needed. */
  value: string
  symbol: React.ReactNode
}) {
  const number = formatAmount(value)

  return (
    <span
      data-slot="amount-text"
      dir="ltr"
      className={cn(
        "flex max-w-full flex-wrap justify-center gap-x-[0.25em] text-center leading-[1.27] font-extrabold",
        className
      )}
      // A digit is about 0.62em wide.
      style={{
        fontSize: `min(30px, ${(100 / (number.length * 0.62)).toFixed(2)}cqw)`,
        ...style,
      }}
      {...props}
    >
      <span className="whitespace-nowrap">{number}</span>
      <span>{symbol}</span>
    </span>
  )
}

export { AmountText }
