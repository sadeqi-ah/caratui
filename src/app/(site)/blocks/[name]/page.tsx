import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { BreadcrumbData } from "@/components/site/json-ld"
import { Prose } from "@/components/site/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { BlockPreview } from "@/components/site/preview"
import { PropsTable } from "@/components/site/props-table"
import { blocks, pages } from "@/docs/pages"
import { parts } from "@/docs/props"
import { getExampleSource } from "@/docs/source"
import { pageMetadata } from "@/lib/site"
import { Button } from "@/registry/carat/ui/button"

export function generateStaticParams() {
  return blocks.map(({ name }) => ({ name }))
}

export async function generateMetadata({
  params,
}: PageProps<"/blocks/[name]">): Promise<Metadata> {
  const { name } = await params
  const page = blocks.find((page) => page.name === name)
  if (!page) return {}
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: page.href,
    image: page.name,
  })
}

export default async function BlockPage({
  params,
}: PageProps<"/blocks/[name]">) {
  const { name } = await params
  const page = blocks.find((page) => page.name === name)
  if (!page) notFound()
  const source = getExampleSource(name)
  const notes = page.content.notes

  return (
    <main className="animate-page-in mx-auto flex w-full max-w-7xl flex-col gap-14 px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
      <BreadcrumbData page={page} parent={{ title: "Blocks", path: "/blocks" }} />
      <header className="flex flex-col gap-3">
        <h1 className="text-[2.5rem]/12 font-extrabold">{page.title}</h1>
        <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
          {page.content.lead ?? page.description}
        </p>
      </header>
      <BlockPreview name={name} title={page.title} code={source} />
      <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,27.5rem)]">
        <div className="flex min-w-0 flex-col gap-14">
          <Section title="Install">
            <InstallCommand name={name} />
          </Section>
          <Section title="Props">
            <PropsTable parts={parts[name] ?? []} />
          </Section>
        </div>
        <div className="flex min-w-0 flex-col gap-14">
          <Section
            title={page.files.length > 1 ? "Files it adds" : "File it adds"}
          >
            <ul className="flex flex-col gap-3 rounded-[20px] bg-card px-5 py-4 font-mono text-sm/[22px]">
              {page.files.map((file) => (
                <li key={file} className="[overflow-wrap:anywhere]">
                  {file}
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Built from">
            <ul className="flex flex-wrap gap-2">
              {page.dependencies.map((dependency) => {
                const linked = pages.find((page) => page.name === dependency)
                return linked ? (
                  <li key={dependency}>
                    <Button asChild size="sm" variant="secondary">
                      <Link href={linked.href}>{linked.title}</Link>
                    </Button>
                  </li>
                ) : null
              })}
            </ul>
          </Section>
          {notes && (
            <Section title="Good to know">
              <ul className="flex list-disc flex-col gap-3 ps-5 marker:text-link">
                {notes.map((note) => (
                  <li key={note} className="ps-1 text-pretty">
                    <Prose>{note}</Prose>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </main>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-4">
      <h2 className="text-[26px]/8.5 font-extrabold">{title}</h2>
      {children}
    </section>
  )
}
