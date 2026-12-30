import type { Metadata } from "next"
import Link from "next/link"

import { CodeBlock, Prose } from "@/components/site/code-block"
import { Contents, ContentsMenu } from "@/components/site/contents"
import { DocsSection, PageCard } from "@/components/site/docs-section"
import { IconSteps } from "@/components/site/icon-steps"
import { Command, ManagerTabs } from "@/components/site/install-command"
import { registryUrl } from "@/docs/pages"
import { pageMetadata } from "@/lib/site"
import { Button } from "@/registry/carat/ui/button"

export const metadata: Metadata = pageMetadata({
  title: "Install",
  description: "From an empty folder to the first button, in five steps.",
  path: "/docs/install",
  image: "install",
})

const sections = [
  { id: "project", title: "1. Project" },
  { id: "registry", title: "2. Registry" },
  { id: "icons", title: "3. Icons" },
  { id: "theme", title: "4. Colors and font" },
  { id: "component", title: "5. First component" },
  { id: "dark", title: "Dark theme" },
  { id: "rtl", title: "Right to left" },
  { id: "telegram", title: "Telegram mini app" },
  { id: "problems", title: "If something looks wrong" },
]

const problems = [
  {
    title: "Buttons have no color",
    text: "The theme is missing. Do step 4.",
  },
  {
    title: "A button is square, or has another height",
    text: "It is still the one that shadcn made with the project. Do step 5 again, and let it replace the file.",
  },
  {
    title: "The code says IconPlaceholder",
    text: "The library in `components.json` is not one of the five. Correct it, then add the component again with `--overwrite`.",
  },
  {
    title: "An icon package cannot be found",
    text: "Install the package from step 3.",
  },
  {
    title: "The CSS has lines such as --chart-1: var(--chart-1)",
    text: "shadcn writes them for values that are not plain colors, and they do no harm: the real value is in `:root`. If `bg-primary-tint` does nothing, `--color-primary-tint: var(--primary-tint)` is missing next to them. Do step 4 again.",
  },
  {
    title: "shadcn does not know @carat",
    text: "The `registries` lines are missing from `components.json`, or you are in another folder. Do step 2.",
  },
]

export default function InstallPage() {
  return (
    <>
      <main className="animate-page-in mx-auto flex w-full max-w-180 min-w-0 flex-col gap-14 pt-6 pb-16 lg:pt-10">
        <header className="flex flex-col gap-3">
          <h1 className="text-[2.5rem]/12 font-extrabold">Install</h1>
          <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
            From an empty folder to the first button, in five steps. Each
            component you add is a file in your own project.
          </p>
          <ContentsMenu sections={sections} />
        </header>

        <DocsSection
          id="project"
          title="1. A project with shadcn"
          text="Next.js, Vite, React Router, TanStack Start, Astro and Laravel all work. If your project already has a components.json file, go to step 2."
        >
          <ManagerTabs />
          <Command shadcn="init --base radix" />
        </DocsSection>

        <DocsSection
          id="registry"
          title="2. Tell shadcn where Carat is"
          text="In components.json. A new project already has an empty registries line. Replace it with this."
        >
          <CodeBlock>{`"registries": {\n  "@carat": "${registryUrl}"\n}`}</CodeBlock>
        </DocsSection>

        <DocsSection
          id="icons"
          title="3. Choose the icons"
          text="Components arrive with the icons of the library named in components.json. Name it before you add the first one."
        >
          <IconSteps />
        </DocsSection>

        <DocsSection
          id="theme"
          title="4. Add the colors and the font"
          text="Do this once, since components do not bring the theme with them. shadcn asks before it replaces the colors you have. Answer yes."
        >
          <Command shadcn="add @carat/theme @carat/font-nunito-sans" />
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-3xl bg-primary-tint px-6 py-5">
            <div className="flex flex-col gap-1">
              <h3 className="text-[17px]/5 font-semibold">Your own look?</h3>
              <p className="text-pretty">
                Pick a style, a color and icons on the Create page. One command then
                does steps 1 to 4.
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/create">Open Create</Link>
            </Button>
          </div>
        </DocsSection>

        <DocsSection
          id="component"
          title="5. Add the first component"
          text="A new project already has a button from shadcn. Let this one replace it."
        >
          <Command shadcn="add @carat/button" />
          <CodeBlock>{`import { Button } from "@/components/ui/button"

export default function Page() {
  return <Button>Send</Button>
}`}</CodeBlock>
          <div
            data-surface="card"
            className="flex h-40 items-center justify-center rounded-3xl bg-card"
          >
            <Button>Send</Button>
          </div>
          <p className="text-pretty text-muted-foreground">
            A blue, round button means everything is in place.
          </p>
        </DocsSection>

        <DocsSection
          id="dark"
          title="Dark theme"
          text="Put the dark class on the html element, and every color changes with it. The Next.js projects that shadcn makes already do this."
        >
          <CodeBlock>{`<html className="dark">`}</CodeBlock>
        </DocsSection>

        <DocsSection
          id="rtl"
          title="Right to left"
          text="For Persian, Arabic and Hebrew. The provider tells menus and sliders which way to open."
        >
          <Command shadcn="add direction" />
          <CodeBlock>{`import { DirectionProvider } from "@/components/ui/direction"

<html dir="rtl">
  <body>
    <DirectionProvider dir="rtl">{children}</DirectionProvider>
  </body>
</html>`}</CodeBlock>
          <p className="text-pretty text-muted-foreground">
            <Prose>
              {
                "For Persian text, add `@carat/font-vazirmatn` in step 4 in place of the other font."
              }
            </Prose>
          </p>
        </DocsSection>

        <DocsSection
          id="telegram"
          title="In a Telegram mini app"
          text="Without this line, pulling a sheet down can minimize the whole app."
        >
          <CodeBlock>{`window.Telegram.WebApp.disableVerticalSwipes()`}</CodeBlock>
          <p className="text-pretty text-muted-foreground">
            Inside Telegram, use its own back button in place of the one in the
            page.
          </p>
        </DocsSection>

        <DocsSection id="problems" title="If something looks wrong">
          <ul className="flex flex-col gap-2">
            {problems.map(({ title, text }) => (
              <li
                key={title}
                className="flex flex-col gap-1 rounded-3xl bg-card px-6 py-5"
              >
                <h3 className="font-semibold">{title}</h3>
                <p className="text-pretty text-muted-foreground">
                  <Prose>{text}</Prose>
                </p>
              </li>
            ))}
          </ul>
        </DocsSection>

        <nav aria-label="More pages" className="grid grid-cols-2 gap-4">
          <PageCard href="/create" title="Create" label="Next" isEnd />
        </nav>
      </main>
      <Contents sections={sections} />
    </>
  )
}
