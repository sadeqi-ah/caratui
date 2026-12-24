import { DocsSidebar } from "@/components/site/docs-sidebar"
import { links } from "@/docs/pages"

export default function ComponentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 lg:px-3 xl:pe-6">
      <DocsSidebar links={links} />
      {children}
    </div>
  )
}
