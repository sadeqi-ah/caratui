import Link from "next/link"

import { Button } from "@/registry/carat/ui/button"

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-32 text-center">
      <h1 className="text-[2.5rem]/12 font-extrabold">Nothing here</h1>
      <p className="text-[19px]/7 text-muted-foreground">
        This page does not exist, or it has moved.
      </p>
      <Button asChild className="mt-2">
        <Link href="/components">All components</Link>
      </Button>
    </main>
  )
}
