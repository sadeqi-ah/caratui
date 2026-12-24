"use client"

import { ScaledFrame } from "@/components/site/scaled-frame"
import { useDarkTheme } from "@/lib/theme"

// Its window only opens once its code runs. The others are whole without it.
const running = ["wallet-requests"]

/** The page as a picture, in the theme of the site. */
export function BlockPicture({
  name,
  width = 1280,
  height = 800,
  className,
}: {
  name: string
  width?: number
  height?: number
  className?: string
}) {
  const [dark] = useDarkTheme()
  return (
    <ScaledFrame
      name={name}
      title=""
      dark={dark}
      width={width}
      height={height}
      decorative
      running={running.includes(name)}
      loading="lazy"
      className={className}
    />
  )
}
