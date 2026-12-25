import registry from "../../registry.json"

import { content, helpers, type Content } from "@/docs/content"

export type Group = "Start" | "Base" | "AI" | "Wallet" | "Blocks"

/** What the menus and the search need to know about a page. */
export type PageLink = {
  name: string
  title: string
  description: string
  group: Group
  href: string
}

export type DocsPage = PageLink & {
  content: Content
  /** The files it adds to a project, from the folder of the components. */
  files: string[]
  dependencies: string[]
}

const groups: Record<string, Group> = {
  "registry:ui": "Base",
  "registry:component": "Wallet",
  "registry:block": "Blocks",
}

type Item = {
  name: string
  type: string
  categories?: string[]
  title: string
  description: string
  files?: { path: string }[]
  registryDependencies?: string[]
}

export const pages: DocsPage[] = (registry.items as Item[])
  .filter((item) => item.type in groups && !helpers.includes(item.name))
  .map((item) => {
    const group =
      item.type === "registry:ui" && item.categories?.includes("ai")
        ? "AI"
        : groups[item.type]
    return {
      name: item.name,
      title: item.title,
      description: item.description,
      group,
      href: `/${group === "Blocks" ? "blocks" : "components"}/${item.name}`,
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

export const components = [
  ...pages.filter((page) => page.group === "Base"),
  ...pages.filter((page) => page.group === "AI"),
  ...pages.filter((page) => page.group === "Wallet"),
]
export const blocks = pages.filter((page) => page.group === "Blocks")

/** Files in src/scenes: a page at the moment that shows best what it does. */
export const scenes = [
  "chat-persian",
  "connect-open",
  "history",
  "request-open",
  "send-amount",
  "swap-persian",
]

const start: PageLink[] = [
  {
    name: "install",
    title: "Install",
    description: "From an empty folder to the first button, in five steps.",
    group: "Start",
    href: "/docs/install",
  },
  {
    name: "themes",
    title: "Themes",
    description: "Pick a color, a font and icons, and take them with you.",
    group: "Start",
    href: "/themes",
  },
]

export const links: PageLink[] = [
  ...start,
  ...[...components, ...blocks].map(
    ({ name, title, description, group, href }) => ({
      name,
      title,
      description,
      group,
      href,
    })
  ),
]

/** Where the registry is served. The placeholder tells readers to fill it in. */
export const registryUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://your-domain"}/r/{name}.json`
