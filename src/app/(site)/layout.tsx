import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { links } from "@/docs/pages"

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader links={links} />
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  )
}
