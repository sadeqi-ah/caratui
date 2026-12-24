"use client"

import * as React from "react"

import {
  Bell,
  Globe,
  Lock,
  More,
  Pencil,
  Search,
  Settings,
  Swap,
  Wallet,
} from "@/components/example-icons"
import { Tokens } from "@/components/data-showcase"
import { Example, ExampleSection, Screen } from "@/components/example-section"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbMenu,
  BreadcrumbPage,
} from "@/registry/carat/ui/breadcrumb"
import { Button } from "@/registry/carat/ui/button"
import { DropdownMenuItem } from "@/registry/carat/ui/dropdown-menu"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderContent,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"
import { Pagination } from "@/registry/carat/ui/pagination"
import {
  Sidebar,
  SidebarContent,
  SidebarExpanded,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarLayout,
  SidebarTrigger,
} from "@/registry/carat/ui/sidebar"
import {
  TopNav,
  TopNavActions,
  TopNavLink,
  TopNavLinks,
  TopNavMenu,
  TopNavMenuItem,
} from "@/registry/carat/ui/top-nav"

export function SiteShowcase() {
  return (
    <ExampleSection title="Top nav, Sidebar, Breadcrumb, Pagination">
      {(container) => (
        <>
          <Example title="A website">
            <Website className="h-120" />
          </Example>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Example title="The same website on a phone">
              <Website className="h-140 max-w-96" />
            </Example>
            <Example title="From right to left">
              <div dir="rtl" lang="fa">
                <Website className="h-140 max-w-96" fa />
              </div>
            </Example>
          </div>
          <Example title="An app">
            <App />
          </Example>
          <Example title="Breadcrumb">
            <Breadcrumb>
              <BreadcrumbItem>
                <BreadcrumbLink href="#wallet">Wallet</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbMenu container={container}>
                  <DropdownMenuItem>Main account</DropdownMenuItem>
                  <DropdownMenuItem>Savings</DropdownMenuItem>
                </BreadcrumbMenu>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href="#tokens">Tokens</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage>Gram</BreadcrumbPage>
              </BreadcrumbItem>
            </Breadcrumb>
          </Example>
          <Example title="Pagination">
            <Pages start={1} count={24} />
            <Pages start={8} count={24} />
            <Pages start={2} count={4} />
            <div dir="rtl" lang="fa">
              <Pages
                start={8}
                count={24}
                locale="fa-IR"
                previousLabel="صفحهٔ قبل"
                nextLabel="صفحهٔ بعد"
                formatPage={(page) => `صفحهٔ ${page.toLocaleString("fa-IR")}`}
                formatStatus={(page, count) =>
                  `صفحهٔ ${page.toLocaleString("fa-IR")} از ${count.toLocaleString("fa-IR")}`
                }
              />
            </div>
          </Example>
        </>
      )}
    </ExampleSection>
  )
}

function Pages({
  start,
  ...props
}: { start: number } & Pick<
  React.ComponentProps<typeof Pagination>,
  | "count"
  | "locale"
  | "previousLabel"
  | "nextLabel"
  | "formatPage"
  | "formatStatus"
>) {
  const [page, setPage] = React.useState(start)
  return <Pagination page={page} onPageChange={setPage} {...props} />
}

const Brand = () => (
  <a href="#carat">
    <span
      aria-hidden
      className="size-7 rounded-lg bg-primary [corner-shape:squircle]"
    />
    Carat
  </a>
)

const products = [
  { name: "Wallet", fa: "کیف پول", text: "Keep and send your tokens", icon: <Wallet /> },
  { name: "Swap", fa: "تبدیل", text: "Change one token for another", icon: <Swap /> },
  { name: "Explorer", fa: "کاوشگر", text: "Look up any address", icon: <Search /> },
  { name: "Alerts", fa: "هشدارها", text: "Know when money arrives", icon: <Bell /> },
]

const developers = [
  { name: "Docs", fa: "مستندات", text: "Start in five minutes", icon: <Pencil /> },
  { name: "Status", fa: "وضعیت", text: "Is everything up", icon: <Globe /> },
  { name: "Security", fa: "امنیت", text: "Audits and rewards", icon: <Lock /> },
]

const company = [
  { name: "About", fa: "دربارهٔ ما", text: "Who makes Carat", icon: <Wallet /> },
  { name: "News", fa: "خبرها", text: "What changed lately", icon: <Bell /> },
]

const menus = [
  { name: "Products", fa: "محصولات", items: products },
  { name: "Developers", fa: "توسعه‌دهندگان", items: developers, columns: 1 },
  { name: "Company", fa: "شرکت", items: company, columns: 1 },
] as const

const links = [
  { name: "Explore", fa: "کاوش" },
  { name: "Help", fa: "راهنما" },
]

function Website({ className, fa = false }: { className: string; fa?: boolean }) {
  const [screen, setScreen] = React.useState<HTMLDivElement | null>(null)
  const [page, setPage] = React.useState("Explore")
  const text = (en: string, persian: string) => (fa ? persian : en)

  return (
    <Screen ref={setScreen} className={className}>
      <div className="h-full overflow-y-auto">
        <TopNav brand={<Brand />}>
          <TopNavLinks
            container={screen}
            dir={fa ? "rtl" : undefined}
            menuLabel={text("Menu", "منو")}
            closeLabel={text("Close", "بستن")}
            footer={<Button>{text("Connect wallet", "اتصال کیف پول")}</Button>}
          >
            {menus.map(({ name, fa: persian, items, ...menu }) => (
              <TopNavMenu key={name} label={text(name, persian)} {...menu}>
                {items.map((item) => (
                  <TopNavMenuItem
                    key={item.name}
                    href="#product"
                    icon={item.icon}
                    description={item.text}
                  >
                    {text(item.name, item.fa)}
                  </TopNavMenuItem>
                ))}
              </TopNavMenu>
            ))}
            {links.map((link) => (
              <TopNavLink
                key={link.name}
                href="#page"
                active={link.name === page}
                onClick={(event) => {
                  event.preventDefault()
                  setPage(link.name)
                }}
              >
                {text(link.name, link.fa)}
              </TopNavLink>
            ))}
          </TopNavLinks>
          <TopNavActions>
            <Button size="sm">{text("Connect", "اتصال")}</Button>
          </TopNavActions>
        </TopNav>
        <div className="flex flex-col items-center gap-4 px-6 py-24 text-center text-balance">
          <h4 className="text-3xl font-extrabold">
            {text("A wallet that stays simple", "کیف پولی که ساده می‌ماند")}
          </h4>
          <p className="text-lg text-muted-foreground">
            {text(
              "Send, receive and swap Gram in a few seconds.",
              "در چند ثانیه بفرستید، بگیرید و تبدیل کنید."
            )}
          </p>
        </div>
        <div className="mx-4 mb-4 h-80 rounded-3xl bg-card" />
      </div>
    </Screen>
  )
}

const places = [
  { name: "Wallet", icon: <Wallet /> },
  { name: "Swap", icon: <Swap /> },
  { name: "Explore", icon: <Globe /> },
  { name: "Activity", icon: <Bell />, badge: 3 },
]

const account = [
  { name: "Security", icon: <Lock /> },
  { name: "Settings", icon: <Settings /> },
]

function App() {
  const [screen, setScreen] = React.useState<HTMLDivElement | null>(null)
  const [place, setPlace] = React.useState("Wallet")

  const item = ({ name, icon, badge }: (typeof places)[number]) => (
    <SidebarItem
      key={name}
      href="#place"
      icon={icon}
      badge={badge}
      active={name === place}
      tooltipContainer={screen}
      onClick={(event) => {
        event.preventDefault()
        setPlace(name)
      }}
    >
      {name}
    </SidebarItem>
  )

  return (
    <Screen ref={setScreen} className="h-170">
      <SidebarLayout className="h-full min-h-0">
        <Sidebar className="h-full" container={screen}>
          <SidebarHeader>
            <SidebarExpanded className="text-xl/7 font-extrabold">
              <span className="size-7 rounded-lg bg-primary" />
              Carat
            </SidebarExpanded>
            <SidebarTrigger />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>{places.map(item)}</SidebarGroup>
            <SidebarGroup label="Account">{account.map(item)}</SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <Avatar className="size-9">
              <AvatarFallback>A</AvatarFallback>
            </Avatar>
            <SidebarExpanded className="flex-1 justify-between">
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-base/5 font-semibold">
                  My wallet
                </span>
                <span className="text-xs/4 text-muted-foreground">
                  UQAb…x7Qe
                </span>
              </span>
              <Button size="icon-sm" variant="ghost" aria-label="Account">
                <More />
              </Button>
            </SidebarExpanded>
          </SidebarFooter>
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto pb-6 sm:px-4 sm:pt-4">
          <div className="flex h-10 items-center gap-2 px-4">
            <SidebarTrigger className="-ms-1.5 md:hidden" />
            <Breadcrumb>
              <BreadcrumbItem>
                <BreadcrumbLink href="#wallet">Wallet</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage>{place}</BreadcrumbPage>
              </BreadcrumbItem>
            </Breadcrumb>
          </div>
          <PageHeader size="lg">
            <PageHeaderContent>
              <PageHeaderTitle>{place}</PageHeaderTitle>
            </PageHeaderContent>
            <PageHeaderActions>
              <Button size="sm" variant="secondary">
                Receive
              </Button>
              <Button size="sm">Send</Button>
            </PageHeaderActions>
          </PageHeader>
          <div className="px-4 pt-2">
            <Tokens />
            <div className="flex justify-end pt-4">
              <Pages start={1} count={24} />
            </div>
          </div>
        </div>
      </SidebarLayout>
    </Screen>
  )
}
