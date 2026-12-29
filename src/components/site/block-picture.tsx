"use client"

import * as React from "react"

import { ScaledFrame } from "@/components/site/scaled-frame"
import { useDarkTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"

// Their windows only open once their code runs. The others are whole without it.
const running = ["connect-open", "request-open"]

/**
 * A page or a scene in the theme of the site. It is a picture until the pointer
 * moves over it or a finger taps it. Then the real page takes its place, so only
 * the ones someone tries cost anything.
 */
export function BlockPicture({
  name,
  width = 1280,
  height = 800,
  rtl,
  inverted = false,
  className,
  entrance,
}: {
  name: string
  width?: number
  height?: number
  rtl?: boolean
  /** Light where the site is dark, and dark where it is light. */
  inverted?: boolean
  className?: string
  /** An animation for when there is something to see. */
  entrance?: string
}) {
  const [dark] = useDarkTheme()
  const [isLive, setLive] = React.useState(false)
  const [isShown, setShown] = React.useState(false)
  const [isReady, setReady] = React.useState(false)
  const frame = { name, dark: dark !== inverted, rtl, width, height, className }

  return (
    <div
      className={cn("relative", entrance && (isShown ? entrance : "opacity-0"))}
      // Not when it enters, which also happens while the page scrolls past.
      onPointerMove={(event) => event.pointerType === "mouse" && setLive(true)}
      onClick={() => setLive(true)}
    >
      <div className={cn(isReady && "invisible")}>
        <ScaledFrame
          {...frame}
          title=""
          decorative
          running={running.includes(name)}
          loading="lazy"
          onShown={() => setShown(true)}
        />
      </div>
      {isLive && (
        <div className={cn("absolute inset-0", !isReady && "opacity-0")}>
          <ScaledFrame
            {...frame}
            title={`${name.replaceAll("-", " ")}, an example`}
            onReady={() => setReady(true)}
          />
        </div>
      )}
    </div>
  )
}
