import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 px-4 pt-8 pb-10 text-[15px]/5 font-medium text-muted-foreground sm:flex-row sm:px-6">
      <p>CaratUI is not made by TON or Telegram.</p>
      <ul className="flex gap-6 max-sm:order-first">
        {[
          ["/docs/install", "Docs"],
          ["/components", "Components"],
          ["/blocks", "Blocks"],
          ["/create", "Create"],
        ].map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              className="rounded-lg outline-offset-4 outline-ring hover:text-foreground focus-visible:outline-2"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </footer>
  )
}
