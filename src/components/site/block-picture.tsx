"use client"

import { ScaledFrame } from "@/components/site/scaled-frame"
import { useDarkTheme } from "@/lib/theme"

// Their windows only open once their code runs. The others are whole without it.
const running = ["connect-open", "request-open"]

/** A page or a scene as a picture, in the theme of the site. */
export function BlockPicture({
  name,
  width = 1280,
  height = 800,
  rtl,
  inverted = false,
  className,
}: {
  name: string
  width?: number
  height?: number
  rtl?: boolean
  /** Light where the site is dark, and dark where it is light. */
  inverted?: boolean
  className?: string
}) {
  const [dark] = useDarkTheme()
  return (
    <ScaledFrame
      name={name}
      title=""
      dark={dark !== inverted}
      rtl={rtl}
      width={width}
      height={height}
      decorative
      running={running.includes(name)}
      loading="lazy"
      className={className}
    />
  )
}
