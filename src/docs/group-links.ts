import type { PageLink } from "@/docs/pages"

/** The headings of the menus, in order, each with its pages. */
export function groupLinks(links: PageLink[]) {
  const groups = new Map<string, PageLink[]>()
  for (const link of links)
    groups.set(link.group, [...(groups.get(link.group) ?? []), link])
  return [...groups]
}
