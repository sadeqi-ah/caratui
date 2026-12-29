"use client"

import * as React from "react"
import { encode } from "uqr"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/registry/carat/ui/skeleton"

// The code is dark on white in the dark theme too, since many scanners cannot
// read a light one. The avatar in the middle gets colors that fit the white.
const tileClasses = [
  "bg-white text-[#2c333e]",
  "[--primary-tint-foreground:color-mix(in_oklab,var(--primary)_65%,black)] [--primary-tint:color-mix(in_srgb,var(--primary)_20%,white)]",
]

type QRCodeProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What the code holds, such as a link. Shows a placeholder until it is set. */
  value?: string
  /** Sits in the middle, such as a large Avatar. */
  children?: React.ReactNode
}

function QRCode({
  className,
  value,
  children,
  "aria-label": label = "QR code",
  ...props
}: QRCodeProps) {
  const covered = Boolean(children)
  const code = React.useMemo(
    () => (value ? drawCode(value, covered) : null),
    [value, covered]
  )

  return (
    <div
      data-slot="qr-code"
      aria-busy={!code || undefined}
      className={cn(
        "relative size-60 shrink-0 rounded-[calc(var(--radius-card,24px)+8px)] p-5",
        code ? tileClasses : "bg-card",
        className
      )}
      {...props}
    >
      {code ? (
        <>
          <svg
            role="img"
            aria-label={label}
            viewBox={`0 0 ${code.size} ${code.size}`}
            className="size-full"
          >
            <path fill="currentColor" fillRule="evenodd" d={code.path} />
          </svg>
          {covered && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              {children}
            </div>
          )}
        </>
      ) : (
        <Skeleton className="size-full rounded-2xl" />
      )}
    </div>
  )
}

/** The radius of the free circle in the middle, as a part of the width. */
const hole = 0.145

// Dots that touch are joined, and only free corners are round. The three eyes
// are drawn whole. Level Q still reads with a quarter missing, far more than
// what the circle takes away.
function drawCode(value: string, covered: boolean) {
  const { data, size } = encode(value, {
    border: 0,
    ecc: covered ? "Q" : "M",
  })
  const eyes = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]
  const middle = size / 2
  const isDark = (x: number, y: number) =>
    Boolean(data[y]?.[x]) &&
    !eyes.some(([ex, ey]) => x >= ex && x < ex + 7 && y >= ey && y < ey + 7) &&
    !(
      covered &&
      Math.hypot(x + 0.5 - middle, y + 0.5 - middle) < size * hole
    )

  let path = ""
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!isDark(x, y)) continue
      const up = isDark(x, y - 1)
      const right = isDark(x + 1, y)
      const down = isDark(x, y + 1)
      const left = isDark(x - 1, y)
      path += roundedSquare(x, y, 1, [
        up || left ? 0 : 0.5,
        up || right ? 0 : 0.5,
        down || right ? 0 : 0.5,
        down || left ? 0 : 0.5,
      ])
    }
  }
  for (const [x, y] of eyes) {
    path += roundedSquare(x, y, 7, [2, 2, 2, 2])
    path += roundedSquare(x + 1, y + 1, 5, [1.2, 1.2, 1.2, 1.2])
    path += roundedSquare(x + 2, y + 2, 3, [0.9, 0.9, 0.9, 0.9])
  }
  return { path, size }
}

/** Clockwise from the top left corner. */
function roundedSquare(
  x: number,
  y: number,
  width: number,
  [a, b, c, d]: [number, number, number, number]
) {
  const arc = (radius: number, dx: number, dy: number) =>
    radius
      ? `a${radius} ${radius} 0 0 1 ${dx * radius} ${dy * radius}`
      : ""
  return (
    `M${x + a} ${y}h${width - a - b}${arc(b, 1, 1)}v${width - b - c}` +
    `${arc(c, -1, 1)}h${-(width - c - d)}${arc(d, -1, -1)}` +
    `v${-(width - d - a)}${arc(a, 1, -1)}z`
  )
}

export { QRCode }
