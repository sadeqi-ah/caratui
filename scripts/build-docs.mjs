// Writes src/docs/props.json from the types and comments in the source, so the
// tables of props on the site are never out of date.
import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import ts from "typescript"

const root = process.cwd()
const registryDir = path.join(root, "src/registry") + path.sep
const { items } = JSON.parse(await readFile("registry.json", "utf8"))

const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile("tsconfig.json", ts.sys.readFile).config,
  ts.sys,
  root
)
const sources = items.flatMap((item) => item.files ?? [])
const program = ts.createProgram(
  sources.map((file) => path.join(root, file.path)),
  config.options
)
const checker = program.getTypeChecker()

/** The function behind an export, also through memo-like calls. */
function componentOf(symbol) {
  const target =
    symbol.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(symbol)
      : symbol
  const declaration = target.declarations?.[0]
  return declaration && ts.isFunctionDeclaration(declaration)
    ? declaration
    : undefined
}

/** `defaultVariants` of every cva call in a file, by the name of its props. */
function variantDefaults(source) {
  const found = {}
  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText() === "defaultVariants" &&
      ts.isObjectLiteralExpression(node.initializer)
    )
      for (const property of node.initializer.properties)
        if (ts.isPropertyAssignment(property))
          found[property.name.getText()] ??= property.initializer.getText()
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

// Most parts that look like a button take its props, which its own page lists.
const isInherited = (property, source) =>
  !source.fileName.endsWith("/ui/button.tsx") &&
  property.declarations.every((node) =>
    node.getSourceFile().fileName.endsWith("/ui/button.tsx")
  )

const flags =
  ts.TypeFormatFlags.NoTruncation |
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
  ts.TypeFormatFlags.WriteArrowStyleSignature

function typeText(type, property, declaration) {
  // What the author wrote reads better than what it resolves to.
  const [own, ...others] = property.declarations ?? []
  if (own && !others.length) {
    if (ts.isPropertySignature(own) && own.type)
      return own.type.getText().replace(/\s+/g, " ").replace(/^\| /, "")
    // A variant: its options, in the order of the source.
    if (
      ts.isPropertyAssignment(own) &&
      ts.isObjectLiteralExpression(own.initializer)
    )
      return own.initializer.properties
        .map((option) => `"${option.name.getText().replaceAll('"', "")}"`)
        .join(" | ")
  }
  return checker
    .typeToString(type, declaration, flags)
    .split(" | ")
    .filter((part) => part !== "undefined" && part !== "null")
    .join(" | ")
    .replace("false | true", "boolean")
}

function describe(name, declaration) {
  const parameter = declaration.parameters[0]
  const source = declaration.getSourceFile()
  if (!parameter) return { name, props: [] }

  const defaults = {}
  if (ts.isObjectBindingPattern(parameter.name))
    for (const element of parameter.name.elements)
      if (element.initializer)
        defaults[(element.propertyName ?? element.name).getText()] =
          element.initializer.getText()
  const variants = variantDefaults(source)

  const type = checker.getTypeAtLocation(parameter)
  const props = checker
    .getPropertiesOfType(type)
    .filter(
      (property) =>
        property.declarations?.some((node) =>
          node.getSourceFile().fileName.startsWith(registryDir)
        ) && !isInherited(property, source)
    )
    .map((property) => ({
      name: property.name,
      type: typeText(
        checker.getTypeOfSymbolAtLocation(property, declaration),
        property,
        declaration
      ),
      required: !(property.flags & ts.SymbolFlags.Optional) || undefined,
      default:
        defaults[property.name] ??
        (property.declarations.some(ts.isPropertySignature)
          ? undefined
          : variants[property.name]),
      text:
        ts.displayPartsToString(property.getDocumentationComment(checker)) ||
        undefined,
    }))

  // The element whose own props it takes too.
  const typeSource = parameter.type?.getText() ?? ""
  const all = `${typeSource} ${
    source.statements
      .filter(ts.isTypeAliasDeclaration)
      .filter((alias) => typeSource.includes(alias.name.text))
      .map((alias) => alias.type.getText())
      .join(" ") ?? ""
  }`
  const element = all.match(/ComponentProps<\s*"(\w+)"/)?.[1]
  const symbol = checker.getSymbolAtLocation(declaration.name)
  return {
    name,
    element,
    text:
      ts.displayPartsToString(symbol.getDocumentationComment(checker)) ||
      undefined,
    props,
  }
}

const docs = {}
for (const item of items) {
  const parts = []
  for (const file of item.files ?? []) {
    if (!file.path.endsWith(".tsx")) continue
    const source = program.getSourceFile(path.join(root, file.path))
    const exported = checker.getExportsOfModule(
      checker.getSymbolAtLocation(source)
    )
    for (const symbol of exported) {
      if (!/^[A-Z]/.test(symbol.name)) continue
      const declaration = componentOf(symbol)
      if (declaration) parts.push(describe(symbol.name, declaration))
    }
  }
  if (parts.length) docs[item.name] = parts
}

await writeFile("src/docs/props.json", `${JSON.stringify(docs, null, 1)}\n`)
