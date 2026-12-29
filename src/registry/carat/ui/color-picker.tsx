"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import { Button } from "@/registry/carat/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"

/** Hue from 0 to 360, saturation and brightness from 0 to 1. */
type Hsv = { h: number; s: number; v: number }

/** "#19e" and "1D95E7" to "#1D95E7". Null for anything else. */
function readHex(text: string) {
  const digits = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(text.trim())?.[1]
  if (!digits) return null
  const long = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits
  return `#${long.toUpperCase()}`
}

function toHex({ h, s, v }: Hsv) {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    const share = v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
    return Math.round(share * 255)
      .toString(16)
      .padStart(2, "0")
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`.toUpperCase()
}

function toHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map(
    (start) => parseInt(hex.slice(start, start + 2), 16) / 255
  )
  const v = Math.max(r, g, b)
  const range = v - Math.min(r, g, b)
  const turn =
    range === 0
      ? 0
      : v === r
        ? ((g - b) / range + 6) % 6
        : v === g
          ? (b - r) / range + 2
          : (r - g) / range + 4
  return { h: turn * 60, s: v === 0 ? 0 : range / v, v }
}

type EyeDropper = new () => { open: () => Promise<{ sRGBHex: string }> }

const getEyeDropper = () =>
  (window as unknown as { EyeDropper?: EyeDropper }).EyeDropper

const useHasEyeDropper = () =>
  React.useSyncExternalStore(
    () => () => {},
    () => getEyeDropper() !== undefined,
    () => false
  )

const defaultLabels = {
  shade: "Shade",
  hue: "Hue",
  hex: "Color as hex",
  pick: "Pick from the screen",
  swatches: "Colors",
}

const limit = (share: number) => Math.min(1, Math.max(0, share))

/** Picks a color, as a hex such as "#1D95E7". Put it on a card or in a Popover. */
function ColorPicker({
  className,
  value: valueProp,
  defaultValue = "#1D95E7",
  onValueChange,
  swatches = [],
  labels: labelsProp,
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "defaultValue"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Colors to start from, as hex. */
  swatches?: string[]
  /** The names of its parts, for screen readers. */
  labels?: Partial<typeof defaultLabels>
}) {
  const labels = { ...defaultLabels, ...labelsProp }
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = readHex(valueProp ?? ownValue) ?? "#000000"
  // Gray has no hue and black no saturation, so the last ones are kept here.
  const [ownHsv, setOwnHsv] = React.useState(() => toHsv(value))
  const hsv = toHex(ownHsv) === value ? ownHsv : toHsv(value)
  const [draft, setDraft] = React.useState<string | null>(null)
  const hasEyeDropper = useHasEyeDropper()

  const setHex = (next: string) => {
    if (next === value) return
    setOwnValue(next)
    onValueChange?.(next)
  }
  const setHsv = (next: Hsv) => {
    setOwnHsv(next)
    setDraft(null)
    setHex(toHex(next))
  }

  return (
    <div
      data-slot="color-picker"
      role="group"
      className={cn("flex w-full min-w-0 flex-col gap-3.5", className)}
      {...props}
    >
      <Area
        role="slider"
        aria-label={labels.shade}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={value}
        x={hsv.s}
        y={1 - hsv.v}
        color={value}
        onMove={(x, y) => setHsv({ h: hsv.h, s: x, v: 1 - y })}
        style={{
          background: `linear-gradient(transparent, #000), linear-gradient(to right, #fff, transparent), hsl(${hsv.h} 100% 50%)`,
        }}
        className="h-37.5 rounded-[calc(var(--radius-card,24px)-8px)]"
      />
      <Area
        role="slider"
        aria-label={labels.hue}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        x={hsv.h / 360}
        color={`hsl(${hsv.h} 100% 50%)`}
        // At 360 it would be red again, and jump to the start.
        onMove={(x) => setHsv({ ...hsv, h: Math.min(359.9, x * 360) })}
        style={{
          background:
            "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
        }}
        className="h-4 rounded-full before:absolute before:inset-x-0 before:-inset-y-3"
      />
      <div className="flex items-center gap-2">
        <InputGroup dir="ltr" className="flex-1 ps-2">
          <InputGroupAddon>
            <span
              style={{ background: value }}
              className="size-8 rounded-full inset-ring inset-ring-foreground/10"
            />
          </InputGroupAddon>
          <InputGroupInput
            aria-label={labels.hex}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={draft ?? value}
            onChange={(event) => {
              setDraft(event.target.value)
              // Three digits may still become six.
              const next = readHex(event.target.value)
              if (next && event.target.value.replace("#", "").length === 6)
                setHex(next)
            }}
            onBlur={() => {
              const next = draft === null ? null : readHex(draft)
              if (next) setHex(next)
              setDraft(null)
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || draft === null) return
              event.preventDefault()
              const next = readHex(draft)
              if (next) setHex(next)
              setDraft(null)
            }}
          />
        </InputGroup>
        {hasEyeDropper && (
          <Button
            type="button"
            size="icon"
            variant="secondary"
            aria-label={labels.pick}
            onClick={async () => {
              const EyeDropper = getEyeDropper()
              // It fails when people press Escape.
              const picked = await new EyeDropper!().open().catch(() => null)
              const next = picked && readHex(picked.sRGBHex)
              if (next) setHex(next)
            }}
          >
            <IconPlaceholder
              hugeicons="ColorPickerIcon"
              lucide="PipetteIcon"
              tabler="IconColorPicker"
              phosphor="EyedropperIcon"
              remixicon="RiSipLine"
              aria-hidden
            />
          </Button>
        )}
      </div>
      {swatches.length > 0 && (
        <div
          role="group"
          aria-label={labels.swatches}
          className="flex flex-wrap gap-2"
        >
          {swatches.map((swatch) => {
            const isCurrent = readHex(swatch) === value
            return (
              <button
                key={swatch}
                type="button"
                aria-label={swatch}
                aria-pressed={isCurrent}
                onClick={() => {
                  setDraft(null)
                  setHex(readHex(swatch) ?? value)
                }}
                className="relative flex size-8 cursor-pointer items-center justify-center rounded-full inset-ring-ring outline-offset-1 outline-ring transition-[scale] duration-150 ease-out focus-visible:outline-2 motion-safe:active:scale-90 aria-pressed:inset-ring-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1"
              >
                <span
                  style={{ background: swatch }}
                  className={cn(
                    "rounded-full transition-[width,height] duration-150 ease-out motion-reduce:transition-none",
                    isCurrent ? "size-5.5" : "size-7"
                  )}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** A place with one thumb. With a y it moves in both directions. */
function Area({
  className,
  style,
  x,
  y,
  color,
  onMove,
  ...props
}: React.ComponentProps<"div"> & {
  x: number
  y?: number
  color: string
  onMove: (x: number, y: number) => void
}) {
  const point = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    onMove(
      limit((event.clientX - box.left) / box.width),
      limit((event.clientY - box.top) / box.height)
    )
  }

  return (
    <div
      // Colors have the same order in every language.
      dir="ltr"
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={100}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        point(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) point(event)
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 0.1 : 0.01
        const isFlat = y === undefined
        const move = {
          ArrowRight: [step, 0],
          ArrowLeft: [-step, 0],
          ArrowUp: isFlat ? [step, 0] : [0, -step],
          ArrowDown: isFlat ? [-step, 0] : [0, step],
          Home: [-1, 0],
          End: [1, 0],
        }[event.key]
        if (!move) return
        event.preventDefault()
        onMove(limit(x + move[0]), limit((y ?? 0) + move[1]))
      }}
      style={style}
      className={cn(
        "group/area relative w-full shrink-0 cursor-pointer touch-none outline-hidden select-none",
        className
      )}
      {...props}
    >
      <span
        style={{
          background: color,
          left: `${x * 100}%`,
          top: y === undefined ? "50%" : `${y * 100}%`,
        }}
        className="pointer-events-none absolute size-6.5 -translate-1/2 rounded-full border-3 border-white shadow-[0_1px_6px_rgb(0_0_0/0.3)] group-focus-visible/area:outline-2 group-focus-visible/area:outline-ring"
      />
    </div>
  )
}

export { ColorPicker }
