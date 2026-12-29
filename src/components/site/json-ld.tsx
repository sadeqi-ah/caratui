import { siteName, urlOf } from "@/lib/site"

/** Facts for search engines, in the words of schema.org. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // A "<" in a text could otherwise end the script.
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  )
}

/** Where a page is on the site, which a search result shows above its title. */
export function BreadcrumbData({
  page,
  parent,
}: {
  page: { title: string; href: string }
  parent: { title: string; path: string }
}) {
  return (
    <JsonLd
      data={{
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: siteName, item: urlOf("/") },
          { name: parent.title, item: urlOf(parent.path) },
          { name: page.title, item: urlOf(page.href) },
        ].map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          ...item,
        })),
      }}
    />
  )
}
