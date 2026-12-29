import Link from "next/link"

import { cn } from "@/lib/utils"

/** A part of a page that the list beside it links to. */
export function DocsSection({
  id,
  title,
  text,
  children,
}: {
  id: string
  title: string
  text?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-label={title} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px]/8.5 font-extrabold">{title}</h2>
        {text && <p className="text-pretty text-muted-foreground">{text}</p>}
      </div>
      {children}
    </section>
  )
}

/** Goes to the page before or after this one. */
export function PageCard({
  href,
  title,
  label,
  isEnd,
}: {
  href: string
  title: string
  label: string
  isEnd: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col gap-1 rounded-3xl bg-card px-6 py-5 outline-ring transition-[background-color,scale] duration-150 hover:bg-accent motion-safe:active:scale-[0.98] focus-visible:outline-2",
        isEnd && "col-start-2 text-end"
      )}
    >
      <span className="text-[15px]/5 text-muted-foreground">{label}</span>
      <span className="font-semibold">{title}</span>
    </Link>
  )
}
