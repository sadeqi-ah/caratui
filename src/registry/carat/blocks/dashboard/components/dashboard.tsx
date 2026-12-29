"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  payments,
  PaymentsTable,
} from "@/registry/carat/blocks/dashboard/components/payments-table"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { Badge } from "@/registry/carat/ui/badge"
import { BarChart } from "@/registry/carat/ui/bar-chart"
import { Button } from "@/registry/carat/ui/button"
import { Card } from "@/registry/carat/ui/card"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/registry/carat/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/carat/ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/registry/carat/ui/empty"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/carat/ui/popover"
import {
  AccountCard,
  SideCards,
  SideCardsLayout,
  SideCardsMain,
  SideMenu,
  SideMenuItem,
  SummaryCard,
  SummaryCardCaption,
  SummaryCardHeader,
  SummaryCardPicker,
  SummaryCardStatus,
  SummaryCardValue,
} from "@/registry/carat/ui/side-cards"
import {
  Stat,
  StatChange,
  StatDescription,
  StatLabel,
  StatValue,
} from "@/registry/carat/ui/stat"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

// Your data goes here.
const shops = [
  { name: "Nova Shop", received: "$12,480.50" },
  { name: "Atlas Coffee", received: "$3,120.00" },
  { name: "Mint Studio", received: "$860.75" },
]

const shopPages = [
  { name: "Overview", icon: <OverviewGlyph /> },
  { name: "Payments", icon: <PaymentsGlyph />, value: "48" },
  { name: "Customers", icon: <PeopleGlyph />, value: "12" },
  { name: "Payouts", icon: <PayoutsGlyph /> },
  { name: "Products", icon: <ProductsGlyph />, value: "36" },
  { name: "Settings", icon: <SettingsGlyph /> },
]

const workspacePages = [
  { name: "Shops", icon: <ProductsGlyph />, value: "3" },
  { name: "Members", icon: <PeopleGlyph />, value: "2" },
  { name: "Workspace settings", icon: <SettingsGlyph /> },
]

const workspaces = [
  { name: "Sara’s workspace", role: "Owner" },
  { name: "Atlas Studio", role: "Member" },
]

const byDay = (values: number[]) =>
  values.map((value, i) => ({ label: `${i + 1} Dec`, value }))

const received = byDay([266, 364, 308, 490, 427, 210, 168, 462, 574, 518, 420, 672, 840, 485])
const count = byDay([3, 2, 4, 3, 2, 3, 5, 3, 2, 4, 5, 4, 3, 5])

const formatMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
}).format

type Container = HTMLElement | null

export function Dashboard({
  defaultPage = "Overview",
  container,
}: {
  defaultPage?: string
  /** Where menus and dialogs render. The end of the body by default. */
  container?: Container
}) {
  const [page, setPage] = React.useState(defaultPage)
  const [shopName, setShopName] = React.useState(shops[0].name)
  const shop = shops.find(({ name }) => name === shopName) ?? shops[0]
  const isWorkspace = workspacePages.some(({ name }) => name === page)
  const pages = isWorkspace ? workspacePages : shopPages

  return (
    <SideCardsLayout>
      <SideCards footer={<Account container={container} />}>
        {isWorkspace ? (
          <Card className="w-full shrink-0 rounded-[calc(var(--radius-card,24px)+2px)] px-4">
            <div className="flex items-center gap-3">
              <Avatar size="lg">
                <AvatarFallback>S</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate text-[17px]/5 font-bold">
                  Sara’s workspace
                </div>
                <div className="truncate text-[13px]/[18px] font-medium text-muted-foreground">
                  3 shops · 2 members
                </div>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPage("Overview")}
            >
              Back to {shop.name}
            </Button>
          </Card>
        ) : (
          <SummaryCard folded={page === "Payments"}>
            <SummaryCardHeader>
              <SummaryCardStatus>Live</SummaryCardStatus>
              December
            </SummaryCardHeader>
            <SummaryCardValue>{shop.received}</SummaryCardValue>
            <SummaryCardCaption>Received this month</SummaryCardCaption>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SummaryCardPicker media={shop.name[0]} value={shop.received}>
                  {shop.name}
                </SummaryCardPicker>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                container={container}
                className="w-(--radix-dropdown-menu-trigger-width)"
              >
                <DropdownMenuLabel>Shops</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={shop.name}
                  onValueChange={setShopName}
                >
                  {shops.map(({ name }) => (
                    <DropdownMenuRadioItem key={name} value={name}>
                      <Avatar size="sm">
                        <AvatarFallback>{name[0]}</AvatarFallback>
                      </Avatar>
                      {name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setPage("Shops")}>
                  <ProductsGlyph />
                  All shops
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SummaryCard>
        )}
        <SideMenu key={isWorkspace ? "workspace" : "shop"}>
          {pages.map(({ name, ...item }) => (
            <SideMenuItem
              key={name}
              // Use the links of your router here.
              href="#page"
              active={name === page}
              onClick={(event) => {
                event.preventDefault()
                setPage(name)
              }}
              {...item}
            >
              {name}
            </SideMenuItem>
          ))}
        </SideMenu>
      </SideCards>
      <SideCardsMain>
        <div className="flex min-h-9 flex-wrap items-center gap-2 px-1">
          <h1 className="me-auto text-[30px]/9 font-extrabold">{page}</h1>
          {!isWorkspace && (
            <div className="flex gap-2 @max-[40rem]/side-cards:basis-full @max-[40rem]/side-cards:*:flex-1">
              <Button size="sm" variant="secondary">
                Pay out
              </Button>
              <Button size="sm">Create invoice</Button>
            </div>
          )}
        </div>
        {page === "Overview" ? (
          <Overview onSeePayments={() => setPage("Payments")} />
        ) : page === "Payments" ? (
          <PaymentsTable container={container} />
        ) : (
          <Card>
            <Empty>
              <EmptyHeader>
                <EmptyTitle>{page}</EmptyTitle>
                <EmptyDescription>Your page goes here.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </Card>
        )}
      </SideCardsMain>
    </SideCardsLayout>
  )
}

function Overview({ onSeePayments }: { onSeePayments: () => void }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 @min-[40rem]/side-cards:grid-cols-3 @min-[60rem]/side-cards:gap-4">
        <Stat>
          <StatLabel>Payments</StatLabel>
          <StatValue>48</StatValue>
          <StatDescription>
            <StatChange tone="good">+12%</StatChange> since November
          </StatDescription>
        </Stat>
        <Stat>
          <StatLabel>New customers</StatLabel>
          <StatValue>5</StatValue>
          <StatDescription>
            <StatChange tone="good">+2</StatChange> since November
          </StatDescription>
        </Stat>
        <Stat className="@max-[40rem]/side-cards:hidden">
          <StatLabel>Refunds</StatLabel>
          <StatValue>3</StatValue>
          <StatDescription>
            <StatChange tone="good">−2</StatChange> since November
          </StatDescription>
        </Stat>
      </div>
      <div className="grid grid-cols-1 gap-3 @min-[40rem]/side-cards:grid-cols-2 @min-[60rem]/side-cards:gap-4">
        <ChartCard title="Received" value="$6,204.00">
          <BarChart
            label="Received each day"
            className="[--chart-height:8.5rem]"
            data={received}
            formatValue={formatMoney}
          />
        </ChartCard>
        <ChartCard title="Payments" value="48">
          <BarChart
            label="Payments each day"
            className="[--chart-height:8.5rem]"
            data={count}
          />
        </ChartCard>
      </div>
      <div className="flex items-center justify-between px-1 pt-2">
        <h2 className="text-[17px]/5 font-bold">Latest payments</h2>
        <Button
          size="sm"
          variant="ghost"
          className="-me-1"
          onClick={onSeePayments}
        >
          See all
        </Button>
      </div>
      <Card className="gap-0.5 px-2 [--card-space:0.5rem]">
        {payments.slice(0, 5).map((payment) => (
          <div key={payment.id} className="flex h-15 items-center gap-3 px-3">
            <Avatar>
              <AvatarFallback>{payment.name[0]}</AvatarFallback>
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-base/5 font-semibold">
                {payment.name}
              </span>
              <span className="truncate text-[13px]/[18px] font-medium text-muted-foreground">
                {payment.address}
              </span>
            </span>
            {payment.status !== "paid" && (
              <Badge
                variant={payment.status === "failed" ? "destructive" : "warning"}
                className="capitalize"
              >
                {payment.status}
              </Badge>
            )}
            <span className="min-w-20 text-end text-[15px]/5 font-semibold tabular-nums">
              {formatMoney(payment.amount)}
            </span>
          </div>
        ))}
      </Card>
    </>
  )
}

function ChartCard({
  title,
  value,
  children,
}: {
  title: string
  value: string
  children: React.ReactNode
}) {
  return (
    <Card className="px-5">
      <div className="flex items-center justify-between gap-3 text-[13px]/[18px] font-medium text-muted-foreground">
        <div className="min-w-0">
          <h2 className="truncate">{title}</h2>
          <div className="text-[30px]/9 font-extrabold text-foreground tabular-nums">
            {value}
          </div>
        </div>
        Last 14 days
      </div>
      {children}
    </Card>
  )
}

/** A popover beside the page, and a sheet where the account is only a picture. */
function Account({ container }: { container?: Container }) {
  const [open, setOpen] = React.useState<"popover" | "sheet" | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  return (
    <>
      <Popover
        open={open === "popover"}
        onOpenChange={(isOpen) => {
          const width = triggerRef.current?.offsetWidth ?? 0
          setOpen(isOpen ? (width < 100 ? "sheet" : "popover") : null)
        }}
      >
        <PopoverTrigger asChild>
          <AccountCard
            ref={triggerRef}
            name="Sara Lind"
            description="Owner · Sara’s workspace"
          />
        </PopoverTrigger>
        <PopoverContent
          aria-label="Account"
          side="top"
          align="start"
          container={container}
          className="w-(--radix-popover-trigger-width) gap-0 p-2"
        >
          <AccountPanel onDone={() => setOpen(null)} />
        </PopoverContent>
      </Popover>
      <Dialog
        open={open === "sheet"}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
      >
        <DialogContent container={container} aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Account</DialogTitle>
          </DialogHeader>
          <DialogBody className="px-2">
            <AccountPanel onDone={() => setOpen(null)} />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  )
}

const rowClasses =
  "relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[var(--radius-row,18px)] px-3 py-2 text-start text-base/5 font-semibold outline-hidden inset-ring-ring focus-visible:inset-ring-2 [&_svg]:size-5 [&_svg]:shrink-0"

const labelClasses =
  "px-3 pt-2 pb-1 text-[13px]/[18px] font-bold text-muted-foreground"

function AccountPanel({ onDone }: { onDone: () => void }) {
  const [workspace, setWorkspace] = React.useState(workspaces[0].name)
  // Connect this to the theme of your app.
  const [theme, setTheme] = React.useState("system")

  return (
    <div className="relative flex flex-col gap-0.5">
      <HoverHighlight items="[data-row]" className="rounded-[var(--radius-row,18px)]" />
      <h3 className={labelClasses}>Workspaces</h3>
      {workspaces.map(({ name, role }) => (
        <button
          key={name}
          type="button"
          data-row
          aria-pressed={name === workspace}
          onClick={() => setWorkspace(name)}
          className={rowClasses}
        >
          <Avatar>
            <AvatarFallback>{name[0]}</AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate">{name}</span>
            <span className="text-[13px]/[18px] font-medium text-muted-foreground">
              {role}
            </span>
          </span>
          {name === workspace && (
            <IconPlaceholder
              hugeicons="Tick02Icon"
              lucide="CheckIcon"
              tabler="IconCheck"
              phosphor="CheckIcon"
              remixicon="RiCheckLine"
              aria-hidden
              className="text-[color:var(--link,var(--primary))]"
            />
          )}
        </button>
      ))}
      <h3 className={labelClasses}>Theme</h3>
      <Tabs value={theme} onValueChange={setTheme} className="px-1 pb-2">
        <TabsList aria-label="Theme" className="w-full">
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="light">Light</TabsTrigger>
          <TabsTrigger value="dark">Dark</TabsTrigger>
        </TabsList>
      </Tabs>
      <button type="button" data-row onClick={onDone} className={rowClasses}>
        <PeopleGlyph />
        Members
      </button>
      <button type="button" data-row onClick={onDone} className={rowClasses}>
        <SettingsGlyph />
        Settings
      </button>
      <button
        type="button"
        data-row
        onClick={onDone}
        className={cn(
          rowClasses,
          "text-[color:var(--danger,var(--destructive))]"
        )}
      >
        <IconPlaceholder
          hugeicons="Logout03Icon"
          lucide="LogOutIcon"
          tabler="IconLogout"
          phosphor="SignOutIcon"
          remixicon="RiLogoutBoxRLine"
          aria-hidden
          className="rtl:-scale-x-100"
        />
        Log out
      </button>
    </div>
  )
}

function OverviewGlyph() {
  return (
    <IconPlaceholder
      hugeicons="DashboardSquare01Icon"
      lucide="LayoutGridIcon"
      tabler="IconLayoutGrid"
      phosphor="SquaresFourIcon"
      remixicon="RiDashboardLine"
      aria-hidden
    />
  )
}

function PaymentsGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Wallet01Icon"
      lucide="WalletIcon"
      tabler="IconWallet"
      phosphor="WalletIcon"
      remixicon="RiWalletLine"
      aria-hidden
    />
  )
}

function PeopleGlyph() {
  return (
    <IconPlaceholder
      hugeicons="UserMultiple02Icon"
      lucide="UsersIcon"
      tabler="IconUsers"
      phosphor="UsersIcon"
      remixicon="RiTeamLine"
      aria-hidden
    />
  )
}

function PayoutsGlyph() {
  return (
    <IconPlaceholder
      hugeicons="ArrowDataTransferVerticalIcon"
      lucide="ArrowDownUpIcon"
      tabler="IconArrowsDownUp"
      phosphor="ArrowsDownUpIcon"
      remixicon="RiArrowUpDownLine"
      aria-hidden
    />
  )
}

function ProductsGlyph() {
  return (
    <IconPlaceholder
      hugeicons="PackageIcon"
      lucide="PackageIcon"
      tabler="IconPackage"
      phosphor="PackageIcon"
      remixicon="RiBox3Line"
      aria-hidden
    />
  )
}

function SettingsGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Settings02Icon"
      lucide="SettingsIcon"
      tabler="IconSettings"
      phosphor="GearIcon"
      remixicon="RiSettings3Line"
      aria-hidden
    />
  )
}
