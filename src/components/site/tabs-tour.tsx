"use client"

import * as React from "react"

/**
 * Goes once through the tabs inside it when they are first seen, to show how
 * they move. It stops as soon as someone comes near.
 */
export function TabsTour({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = ref.current
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return
    let timer = 0
    const tabs = [...element.querySelectorAll("[role=tab]")]
    const go = (index: number) => {
      if (index > tabs.length) return
      // The way a mouse does it, which does not take the focus.
      tabs[index % tabs.length].dispatchEvent(
        new MouseEvent("mousedown", { bubbles: true, button: 0 })
      )
      timer = window.setTimeout(go, 1100, index + 1)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        timer = window.setTimeout(go, 1100, 1)
      },
      { threshold: 1 }
    )
    observer.observe(element)
    const stop = () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
    element.addEventListener("pointerover", stop)
    element.addEventListener("focusin", stop)
    return () => {
      stop()
      element.removeEventListener("pointerover", stop)
      element.removeEventListener("focusin", stop)
    }
  }, [])

  return (
    <div ref={ref} className="w-full">
      {children}
    </div>
  )
}
