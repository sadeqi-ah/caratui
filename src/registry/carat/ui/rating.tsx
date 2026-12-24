"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const sizes = { sm: "size-4", default: "size-6", lg: "size-8" }

function Star({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      strokeWidth={3}
      strokeLinejoin="round"
      className={cn("block shrink-0 fill-current stroke-current", className)}
    >
      <path d="m12 4 2.47 5 5.53.8-4 3.9.94 5.5L12 16.6l-4.94 2.6.94-5.5-4-3.9 5.53-.8Z" />
    </svg>
  )
}

/** Shows a rating, also a part of a star. Write the number beside it too. */
function Rating({
  className,
  value,
  max = 5,
  size = "sm",
  label = `${value} of ${max}`,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  max?: number
  size?: keyof typeof sizes
  /** For screen readers. */
  label?: string
}) {
  const stars = Array.from({ length: max }, (_, i) => (
    <Star key={i} className={sizes[size]} />
  ))

  return (
    <span
      data-slot="rating"
      role="img"
      aria-label={label}
      className={cn("relative inline-flex w-fit shrink-0", className)}
      {...props}
    >
      <span className="flex text-secondary">{stars}</span>
      <span
        style={{ width: `${Math.min(1, Math.max(0, value / max)) * 100}%` }}
        className="absolute inset-y-0 start-0 flex overflow-hidden text-primary"
      >
        {stars}
      </span>
    </span>
  )
}

/** Asks for one. Give it an aria-label, such as "Your rating". */
function RatingInput({
  className,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  max = 5,
  size = "default",
  getStarLabel = (star) => (star === 1 ? "1 star" : `${star} stars`),
  name,
  disabled,
  required,
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  /** Null while there is none. */
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number) => void
  max?: number
  size?: keyof typeof sizes
  /** What a screen reader says for each star. */
  getStarLabel?: (star: number) => string
  name?: string
  disabled?: boolean
  required?: boolean
}) {
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = valueProp === undefined ? ownValue : valueProp
  const [hovered, setHovered] = React.useState<number | null>(null)
  const ownName = React.useId()
  const shown = hovered ?? value ?? 0

  return (
    <div
      data-slot="rating-input"
      role="radiogroup"
      aria-required={required}
      onPointerLeave={() => setHovered(null)}
      className={cn("flex w-fit", disabled && "opacity-40", className)}
      {...props}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <label
          key={star}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse" && !disabled) setHovered(star)
          }}
          className={cn(
            "relative cursor-pointer rounded-[8px] px-0.5 transition-[scale] duration-150 ease-out has-focus-visible:outline-2 has-focus-visible:outline-ring motion-safe:active:scale-90",
            "pointer-coarse:py-2.5",
            disabled && "pointer-events-none"
          )}
        >
          <input
            type="radio"
            name={name ?? ownName}
            value={star}
            checked={star === value}
            disabled={disabled}
            required={required}
            aria-label={getStarLabel(star)}
            onChange={() => {
              setOwnValue(star)
              onValueChange?.(star)
            }}
            className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
          />
          <Star
            className={cn(
              "pointer-events-none transition-colors duration-150",
              sizes[size],
              star <= shown ? "text-primary" : "text-secondary"
            )}
          />
        </label>
      ))}
    </div>
  )
}

export { Rating, RatingInput }
