"use client"

import * as React from "react"

/**
 * The same examples in light and in dark. What opens in a layer of its own gets
 * the container to render in, to take the colors of its example.
 */
export function ExampleSection({
  title,
  children,
}: {
  title: string
  children: (container: HTMLElement | null) => React.ReactNode
}) {
  return (
    <section aria-label={title} className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <Mode title={title} mode="Light">
        {children}
      </Mode>
      <Mode title={title} mode="Dark">
        {children}
      </Mode>
    </section>
  )
}

function Mode({
  title,
  mode,
  children,
}: {
  title: string
  mode: "Light" | "Dark"
  children: (container: HTMLElement | null) => React.ReactNode
}) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)

  return (
    <section
      ref={setContainer}
      aria-label={`${title} ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      {children(container)}
    </section>
  )
}

export function Example({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-3 ${className ?? ""}`}>
      <h4 className="text-[13px]/[18px] font-bold text-muted-foreground">
        {title}
      </h4>
      {children}
    </div>
  )
}

/**
 * A small screen. What is fixed to the screen, such as a bottom bar, is fixed
 * to this instead.
 */
export function Screen({
  className,
  children,
  ref,
}: {
  className?: string
  children: React.ReactNode
  ref?: React.Ref<HTMLDivElement>
}) {
  return (
    <div
      ref={ref}
      className={`relative translate-0 overflow-hidden rounded-3xl bg-background after:pointer-events-none after:absolute after:inset-0 after:z-50 after:rounded-3xl after:inset-ring after:inset-ring-border [&_*]:[scrollbar-width:none] ${className ?? "h-140 max-w-96"}`}
    >
      {children}
    </div>
  )
}
