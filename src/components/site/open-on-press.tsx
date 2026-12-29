"use client"

import * as React from "react"

/** Presses the way a mouse does, since menus open before the button is up. */
function press(element: Element) {
  const options = { bubbles: true, cancelable: true, button: 0 }
  element.dispatchEvent(
    new PointerEvent("pointerdown", { ...options, pointerType: "mouse" })
  )
  element.dispatchEvent(
    new PointerEvent("pointerup", { ...options, pointerType: "mouse" })
  )
  element.dispatchEvent(new MouseEvent("click", options))
}

/**
 * Shows a picture of an open window. Pressing it puts the real example in its
 * place and opens that.
 */
export function OpenOnPress({
  label,
  picture,
  children,
}: {
  label: string
  picture: React.ReactNode
  children: React.ReactNode
}) {
  const [isReal, setReal] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const trigger = isReal && ref.current?.querySelector<HTMLElement>("button, input")
    if (!trigger) return
    trigger.focus({ preventScroll: true })
    press(trigger)
  }, [isReal])

  if (isReal)
    return (
      <div ref={ref} className="contents">
        {children}
      </div>
    )

  return (
    <>
      <div inert aria-hidden className="contents">
        {picture}
      </div>
      <button
        type="button"
        aria-label={`Open the example of ${label}`}
        onClick={() => setReal(true)}
        className="absolute inset-0 cursor-pointer rounded-3xl outline-hidden inset-ring-ring focus-visible:inset-ring-2"
      />
    </>
  )
}
