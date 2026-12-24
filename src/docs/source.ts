import { readFileSync } from "node:fs"
import path from "node:path"

const read = (...file: string[]) =>
  readFileSync(path.join(process.cwd(), "src", ...file), "utf8")

/**
 * An example as someone would write it in their own project: the imports go to
 * the folders the CLI installs to, and the icons come from Hugeicons.
 */
export function getExampleSource(name: string) {
  const source = read("examples", `${name}.tsx`)
    .replace(
      /@\/registry\/carat\/blocks\/[^/]+\/components\//g,
      "@/components/"
    )
    .replace(/@\/registry\/carat\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/carat\//g, "@/")

  const icons = source.match(
    /import \{([^}]+)\} from "@\/components\/example-icons"\n/
  )
  if (!icons) return source.trimEnd()

  const library = read("components", "example-icons.tsx")
  let code = source.replace(icons[0], "")
  const names = icons[1].split(",").flatMap((name) => name.trim() || [])
  const real = names.map((name) => {
    const icon = library
      .split(`export const ${name} = `)[1]
      ?.match(/hugeicons="(\w+)"/)?.[1]
    if (!icon) throw new Error(`Icon ${name} is not in example-icons.tsx`)
    code = code.replaceAll(`<${name} />`, `<HugeiconsIcon icon={${icon}} />`)
    return icon
  })
  const imports = `import { HugeiconsIcon } from "@hugeicons/react"
import { ${real.sort().join(", ")} } from "@hugeicons/core-free-icons"
`
  const directive = '"use client"\n\n'
  return (
    code.startsWith(directive)
      ? directive + imports + code.slice(directive.length)
      : imports + "\n" + code
  )
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()
}
