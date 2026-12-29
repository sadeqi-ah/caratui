import registry from "../../registry.json"

import { categories, type Kind } from "@/docs/categories"
import { content, helpers, type Content } from "@/docs/content"

/** What the menus and the search need to know about a page. */
export type PageLink = {
  name: string
  title: string
  description: string
  kind: Kind
  /** The heading it is under. */
  group: string
  href: string
}

export type DocsPage = PageLink & {
  content: Content
  /** The files it adds to a project, from the folder of the components. */
  files: string[]
  dependencies: string[]
}

type Item = {
  name: string
  type: string
  title: string
  description: string
  files?: { path: string }[]
  registryDependencies?: string[]
}

const pageTypes = ["registry:ui", "registry:component", "registry:block"]

export const pages: DocsPage[] = (registry.items as Item[])
  .filter(({ type, name }) => pageTypes.includes(type) && !helpers.includes(name))
  .map((item) => {
    const isBlock = item.type === "registry:block"
    const category = categories.find(({ names }) => names.includes(item.name))
    if (!isBlock && !category)
      throw new Error(`${item.name} is in no category`)
    return {
      name: item.name,
      title: item.title,
      description: item.description,
      kind: category?.kind ?? "Blocks",
      group: category?.title ?? "Blocks",
      href: `/${isBlock ? "blocks" : "components"}/${item.name}`,
      content: content[item.name] ?? {},
      files: (item.files ?? []).map((file) =>
        file.path
          .replace("src/registry/carat/", "")
          .replace(/^blocks\/[^/]+\//, "")
          .replace(/^ui\//, "components/ui/")
      ),
      dependencies: (item.registryDependencies ?? [])
        .filter((name) => name.startsWith("@carat/"))
        .map((name) => name.replace("@carat/", "")),
    }
  })
  .sort((a, b) => a.title.localeCompare(b.title, "en"))

export const components = categories.flatMap(({ names }) =>
  names.map((name) => {
    const page = pages.find((page) => page.name === name)
    if (!page) throw new Error(`There is no component ${name}`)
    return page
  })
)
export const blocks = pages.filter((page) => page.kind === "Blocks")

/** Files in src/scenes: a page at the moment that shows best what it does. */
export const scenes = [
  "connect-open",
  "create-components",
  "create-kit",
  "history",
  "request-open",
  "send-amount",
]

const start: PageLink[] = [
  {
    name: "install",
    title: "Install",
    description: "From an empty folder to the first button, in five steps.",
    kind: "Start",
    group: "Start",
    href: "/docs/install",
  },
  {
    name: "create",
    title: "Create",
    description:
      "Pick a style, a color, a font and icons, and take them with one command.",
    kind: "Start",
    group: "Start",
    href: "/create",
  },
]

export const links: PageLink[] = [
  ...start,
  ...[...components, ...blocks].map(
    ({ name, title, description, kind, group, href }) => ({
      name,
      title,
      description,
      kind,
      group,
      href,
    })
  ),
]

/** Where the registry is served. The placeholder tells readers to fill it in. */
export const registryUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://your-domain"}/r/{name}.json`
