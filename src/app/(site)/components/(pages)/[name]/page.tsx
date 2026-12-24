import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Chevron } from "@/components/example-icons"
import { CodeBlock, Prose } from "@/components/site/code-block"
import { Contents, ContentsMenu } from "@/components/site/contents"
import { InstallCommand } from "@/components/site/install-command"
import { BlockPreview, Preview } from "@/components/site/preview"
import { PropsTable } from "@/components/site/props-table"
import { components } from "@/docs/pages"
import { parts } from "@/docs/props"
import { getExampleSource } from "@/docs/source"
import { Button } from "@/registry/carat/ui/button"

// Each page is built ahead whole, so there is nothing to show before it.
export const instant = false

export function generateStaticParams() {
  return components.map(({ name }) => ({ name }))
}

export async function generateMetadata({
  params,
}: PageProps<"/components/[name]">): Promise<Metadata> {
  const { name } = await params
  const page = components.find((page) => page.name === name)
  return page ? { title: page.title, description: page.description } : {}
}

export default async function ComponentPage({
  params,
}: PageProps<"/components/[name]">) {
  const { name } = await params
  const index = components.findIndex((page) => page.name === name)
  if (index < 0) notFound()

  const page = components[index]
  const previous = components[index - 1]
  const next = components[index + 1]
  const { content } = page
  const source = getExampleSource(name)
  const examples = await Promise.all(
    (content.examples ?? []).map(async ({ file, title, text }) => {
      const { default: Example } = await import(`@/examples/${file}`)
      return {
        id: file,
        title,
        text,
        code: getExampleSource(file),
        element: <Example />,
      }
    })
  )

  const sections = [
    { id: "install", title: "Install" },
    { id: "use", title: "Use" },
    ...examples.map(({ id, title }) => ({ id, title })),
    ...(parts[name] ? [{ id: "props", title: "Props" }] : []),
    ...(content.notes ? [{ id: "notes", title: "Good to know" }] : []),
  ]

  return (
    <>
      <main className="mx-auto flex w-full max-w-180 min-w-0 flex-col gap-14 pt-6 pb-16 lg:pt-10">
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-[2.5rem]/12 font-extrabold text-balance">
              {page.title}
            </h1>
            <div className="flex gap-2 max-sm:hidden">
              <PageArrow page={previous} label="Previous" />
              <PageArrow page={next} label="Next" />
            </div>
          </div>
          <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
            {content.lead ?? page.description}
          </p>
          <ContentsMenu sections={sections} />
        </header>
        {content.screen ? (
          <BlockPreview name={name} title={page.title} code={source} />
        ) : (
          <Preview
            name={name}
            title={page.title}
            code={source}
            height={content.height}
            onPage={content.onPage}
          />
        )}
        <DocsSection id="install" title="Install">
          <InstallCommand name={name} />
          {page.dependencies.length > 0 && (
            <p className="text-pretty text-muted-foreground">
              It brings what it needs:{" "}
              {page.dependencies.map((dependency, index) => {
                const linked = components.find(
                  (page) => page.name === dependency
                )
                return (
                  <span key={dependency}>
                    {index > 0 && ", "}
                    {linked ? (
                      <Link
                        href={linked.href}
                        className="rounded-sm font-semibold text-link outline-ring hover:underline focus-visible:outline-2"
                      >
                        {linked.title}
                      </Link>
                    ) : (
                      dependency.replace("-", " ")
                    )}
                  </span>
                )
              })}
              .
            </p>
          )}
        </DocsSection>
        <DocsSection id="use" title="Use">
          <CodeBlock className="[&_pre]:max-h-140">{source}</CodeBlock>
        </DocsSection>
        {examples.map(({ id, title, text, code, element }) => (
          <DocsSection key={id} id={id} title={title} text={text}>
            <div
              data-surface="card"
              className="flex min-w-0 justify-center rounded-3xl bg-card px-4 py-10 sm:px-6"
            >
              {element}
            </div>
            <CodeBlock className="[&_pre]:max-h-140">{code}</CodeBlock>
          </DocsSection>
        ))}
        {parts[name] && (
          <DocsSection id="props" title="Props">
            <PropsTable parts={parts[name]} />
          </DocsSection>
        )}
        {content.notes && (
          <DocsSection id="notes" title="Good to know">
            <ul className="flex list-disc flex-col gap-3 ps-5 marker:text-link">
              {content.notes.map((note) => (
                <li key={note} className="ps-1 text-pretty">
                  <Prose>{note}</Prose>
                </li>
              ))}
            </ul>
          </DocsSection>
        )}
        <nav aria-label="More components" className="grid grid-cols-2 gap-4">
          {[previous, next].map((page, index) =>
            page ? (
              <Link
                key={page.name}
                href={page.href}
                className={`flex flex-col gap-1 rounded-3xl bg-card px-6 py-5 outline-ring transition-colors duration-150 hover:bg-accent focus-visible:outline-2 ${index ? "col-start-2 text-end" : ""}`}
              >
                <span className="text-[15px]/5 text-muted-foreground">
                  {index ? "Next" : "Previous"}
                </span>
                <span className="font-semibold">{page.title}</span>
              </Link>
            ) : null
          )}
        </nav>
      </main>
      <Contents sections={sections} />
    </>
  )
}

function DocsSection({
  id,
  title,
  text,
  children,
}: {
  id: string
  title: string
  text?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-label={title} className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-[26px]/8.5 font-extrabold">{title}</h2>
        {text && <p className="text-pretty text-muted-foreground">{text}</p>}
      </div>
      {children}
    </section>
  )
}

function PageArrow({
  page,
  label,
}: {
  page?: (typeof components)[number]
  label: string
}) {
  if (!page) return null
  return (
    <Button
      asChild
      size="icon-sm"
      variant="secondary"
      className={label === "Previous" ? "[&_svg]:-scale-x-100" : undefined}
    >
      <Link href={page.href} aria-label={`${label}: ${page.title}`}>
        <Chevron />
      </Link>
    </Button>
  )
}
