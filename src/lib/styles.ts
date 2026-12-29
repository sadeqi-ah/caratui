import data from "./styles.json"

/** A look for all components, from a theme in registry.json. */
export type Style = {
  name: string
  /** What it is called in the registry. */
  item: string
  title: string
  description: string
  css: object
  cssVars: Record<"light" | "dark", Record<string, string>>
}

/** The first one is what the site itself wears. */
export const styles = data as unknown as Style[]
