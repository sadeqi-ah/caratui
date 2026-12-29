"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  SettingsLook,
  themeNames,
} from "@/registry/carat/blocks/settings/components/settings-look"
import { SettingsNotifications } from "@/registry/carat/blocks/settings/components/settings-notifications"
import {
  Problem,
  RowIcon,
  useWork,
} from "@/registry/carat/blocks/settings/components/settings-parts"
import { SettingsProfile } from "@/registry/carat/blocks/settings/components/settings-profile"
import {
  sampleActions,
  sampleData,
  type SettingsActions,
  type SettingsData,
  type Theme,
} from "@/registry/carat/blocks/settings/components/settings-sample"
import { SettingsSecurity } from "@/registry/carat/blocks/settings/components/settings-security"
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/carat/ui/avatar"
import { BlobIndicator } from "@/registry/carat/ui/blob-indicator"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/registry/carat/ui/empty"
import { HoverHighlight } from "@/registry/carat/ui/hover-highlight"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/registry/carat/ui/item"
import {
  PageHeader,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderStart,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"
import { Spinner } from "@/registry/carat/ui/spinner"

const pages = [
  {
    name: "profile",
    title: "Profile",
    text: "People you work with see this.",
    icon: <UserGlyph />,
  },
  {
    name: "security",
    title: "Security",
    text: "How you get in, and where you are signed in.",
    icon: <LockGlyph />,
  },
  {
    name: "notifications",
    title: "Notifications",
    text: "What we tell you, and where.",
    icon: <BellGlyph />,
  },
  {
    name: "look",
    title: "Look",
    text: "Only on this device.",
    icon: <MoonGlyph />,
  },
  {
    name: "plan",
    title: "Plan and payments",
    text: "What you pay for.",
    icon: <CardGlyph />,
  },
] as const

export type SettingsPageName = (typeof pages)[number]["name"]

/**
 * A menu beside the page where there is room, and a list that opens each page
 * on a phone. Set --screen-height where the app is not as tall as the window.
 */
export function Settings({
  className,
  data = sampleData,
  actions = sampleActions,
  defaultPage = null,
  theme: themeProp,
  onThemeChange,
  onBack,
  container,
}: {
  className?: string
  data?: SettingsData
  /** Your server. */
  actions?: SettingsActions
  /** Null for the list on a phone, and the first page on a computer. */
  defaultPage?: SettingsPageName | null
  theme?: Theme
  onThemeChange?: (theme: Theme) => void
  /** Leaves the settings. Shows a back button above the list on a phone. */
  onBack?: () => void
  /** Where menus and windows render. The end of the body by default. */
  container?: HTMLElement | null
}) {
  const [page, setPage] = React.useState(defaultPage)
  const [profile, setProfile] = React.useState(data.profile)
  const [isUnsaved, setUnsaved] = React.useState(false)
  const [ownTheme, setOwnTheme] = React.useState<Theme>("device")
  const theme = themeProp ?? ownTheme
  const { busy, problem, run } = useWork()
  const rootRef = React.useRef<HTMLDivElement>(null)
  // What gets the focus once the other page shows, on a phone.
  const nextFocus = React.useRef<string | null>(null)

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    // A new page starts at its top.
    if (root.getBoundingClientRect().top < 0)
      root.scrollIntoView({ block: "start" })
    if (nextFocus.current)
      root.querySelector<HTMLElement>(nextFocus.current)?.focus()
    nextFocus.current = null
  }, [page])

  const signOut = () => run("sign-out", actions.signOut)

  // In your app these can be links of your router.
  const open = (name: SettingsPageName) => {
    nextFocus.current = `[data-page=${name}] h1`
    setPage(name)
  }

  const values: Partial<Record<SettingsPageName, string>> = {
    look: themeNames[theme],
    plan: data.plan,
  }

  const contents: Record<SettingsPageName, React.ReactNode> = {
    profile: (
      <SettingsProfile
        profile={profile}
        onSaved={setProfile}
        save={actions.saveProfile}
        onUnsavedChange={setUnsaved}
        container={container}
      />
    ),
    security: (
      <SettingsSecurity
        security={data.security}
        actions={actions}
        container={container}
      />
    ),
    notifications: (
      <SettingsNotifications
        notifications={data.notifications}
        actions={actions}
      />
    ),
    look: (
      <SettingsLook
        theme={theme}
        onThemeChange={(theme) => {
          setOwnTheme(theme)
          onThemeChange?.(theme)
        }}
      />
    ),
    plan: (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Plan and payments</EmptyTitle>
          <EmptyDescription>Your page goes here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    ),
  }

  return (
    <div
      ref={rootRef}
      data-slot="settings"
      className={cn(
        "@container/settings flex w-full bg-background text-foreground",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-4xl min-w-0 @3xl/settings:gap-3 @3xl/settings:px-3">
        <nav
          aria-label="Settings"
          className="sticky top-0 hidden h-[var(--screen-height,100svh)] w-55 shrink-0 flex-col gap-4 overflow-y-auto py-6 @3xl/settings:flex"
        >
          <h1 className="px-3 text-[26px]/8.5 font-extrabold">Settings</h1>
          <ul className="group/settings-menu relative flex flex-col gap-1">
            <BlobIndicator
              as="li"
              active="[aria-current=page]"
              items="[data-slot=settings-menu-item]"
              className="rounded-full"
            />
            <HoverHighlight
              as="li"
              items="[data-slot=settings-menu-item]:not([aria-current=page])"
              className="rounded-full"
            />
            {pages.map(({ name, title, icon }) => (
              <li key={name}>
                <MenuButton
                  icon={icon}
                  aria-current={
                    name === (page ?? "profile") ? "page" : undefined
                  }
                  onClick={() => setPage(name)}
                >
                  {title}
                  {name === "profile" && isUnsaved && <UnsavedDot />}
                </MenuButton>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-2">
            <Problem>{problem}</Problem>
            <MenuButton
              icon={busy ? <Spinner className="size-5" /> : <SignOutGlyph />}
              disabled={busy !== null}
              onClick={signOut}
              className="hover:bg-accent"
            >
              Sign out
            </MenuButton>
          </div>
        </nav>
        <main className="flex min-w-0 flex-1 flex-col">
          <div
            className={cn(
              "flex flex-col gap-3 pb-8 @3xl/settings:hidden",
              page && "hidden"
            )}
          >
            <PageHeader>
              {onBack && (
                <PageHeaderStart>
                  <PageHeaderBack onClick={onBack} />
                </PageHeaderStart>
              )}
              <PageHeaderContent>
                <PageHeaderTitle>Settings</PageHeaderTitle>
              </PageHeaderContent>
            </PageHeader>
            <div className="flex flex-col gap-3 px-4">
              <ItemGroup>
                <ListItem name="profile" onClick={() => open("profile")}>
                  <Avatar aria-hidden className="size-11 text-xl/6">
                    {profile.picture && (
                      <AvatarImage src={profile.picture} alt="" />
                    )}
                    <AvatarFallback>{profile.name.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <ItemContent>
                    <ItemTitle>{profile.name}</ItemTitle>
                    <ItemDescription>
                      <bdi>{profile.email}</bdi>
                    </ItemDescription>
                  </ItemContent>
                  {isUnsaved && <UnsavedDot />}
                </ListItem>
              </ItemGroup>
              <ItemGroup>
                {pages.slice(1).map(({ name, title, icon }) => (
                  <ListItem key={name} name={name} onClick={() => open(name)}>
                    <RowIcon>{icon}</RowIcon>
                    <ItemContent>
                      <ItemTitle>{title}</ItemTitle>
                    </ItemContent>
                    {values[name] && (
                      <span className="text-[15px]/5 font-medium text-muted-foreground">
                        {values[name]}
                      </span>
                    )}
                  </ListItem>
                ))}
              </ItemGroup>
              <ItemGroup>
                <Item
                  asChild
                  className="text-[color:var(--danger,var(--destructive))]"
                >
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={signOut}
                  >
                    <RowIcon tone="danger">
                      {busy ? (
                        <Spinner className="size-4.5" />
                      ) : (
                        <SignOutGlyph />
                      )}
                    </RowIcon>
                    <ItemContent>
                      <ItemTitle>Sign out</ItemTitle>
                    </ItemContent>
                  </button>
                </Item>
              </ItemGroup>
              <Problem>{problem}</Problem>
            </div>
          </div>
          {/* All of them stay, so nothing that was typed is lost. */}
          {pages.map(({ name, title, text }) => (
            <section
              key={name}
              data-page={name}
              aria-label={title}
              className={cn(
                "min-w-0 flex-1 flex-col gap-3 pb-4 @3xl/settings:gap-5 @3xl/settings:py-6",
                name === page
                  ? "flex"
                  : name === "profile" && page === null
                    ? "hidden @3xl/settings:flex"
                    : "hidden"
              )}
            >
              <PageHeader className="@3xl/settings:hidden">
                <PageHeaderStart>
                  <PageHeaderBack
                    onClick={() => {
                      nextFocus.current = `[data-opens=${name}]`
                      setPage(null)
                    }}
                  />
                </PageHeaderStart>
                <PageHeaderContent>
                  <PageHeaderTitle tabIndex={-1} className="outline-hidden">
                    {title}
                  </PageHeaderTitle>
                </PageHeaderContent>
              </PageHeader>
              <div className="hidden flex-col gap-0.5 px-3 @3xl/settings:flex">
                <h2 className="text-[26px]/8.5 font-extrabold">{title}</h2>
                <p className="text-[15px]/5 font-medium text-muted-foreground">
                  {text}
                </p>
              </div>
              <div className="flex flex-1 flex-col px-4 @3xl/settings:px-3">
                {contents[name]}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  )
}

function MenuButton({
  className,
  icon,
  children,
  ...props
}: React.ComponentProps<"button"> & { icon: React.ReactNode }) {
  return (
    <button
      type="button"
      data-slot="settings-menu-item"
      className={cn(
        "relative flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-full px-3 text-start text-[15px]/5 font-bold inset-ring-ring outline-hidden transition-colors duration-150 focus-visible:inset-ring-2 disabled:pointer-events-none disabled:opacity-60",
        "aria-[current=page]:text-[color:var(--primary-tint-foreground,var(--primary))] group-not-data-indicator/settings-menu:aria-[current=page]:bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]",
        "[&>svg]:size-5 [&>svg]:shrink-0 not-aria-[current=page]:[&>svg]:text-muted-foreground",
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}

/** A row that opens a page on a phone. */
function ListItem({
  name,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "name"> & { name: SettingsPageName }) {
  return (
    <Item asChild>
      <button type="button" data-opens={name} {...props}>
        {children}
        <ItemActions>
          <IconPlaceholder
            hugeicons="ArrowRight01Icon"
            lucide="ChevronRightIcon"
            tabler="IconChevronRight"
            phosphor="CaretRightIcon"
            remixicon="RiArrowRightSLine"
            aria-hidden
            className="rtl:-scale-x-100"
          />
        </ItemActions>
      </button>
    </Item>
  )
}

function UnsavedDot() {
  return (
    <span className="ms-auto size-2 shrink-0 rounded-full bg-primary">
      <span className="sr-only">Not saved yet</span>
    </span>
  )
}

function UserGlyph() {
  return (
    <IconPlaceholder
      hugeicons="UserIcon"
      lucide="UserIcon"
      tabler="IconUser"
      phosphor="UserIcon"
      remixicon="RiUserLine"
      aria-hidden
    />
  )
}

function LockGlyph() {
  return (
    <IconPlaceholder
      hugeicons="SquareLock02Icon"
      lucide="LockIcon"
      tabler="IconLock"
      phosphor="LockIcon"
      remixicon="RiLockLine"
      aria-hidden
    />
  )
}

function BellGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Notification03Icon"
      lucide="BellIcon"
      tabler="IconBell"
      phosphor="BellIcon"
      remixicon="RiNotification3Line"
      aria-hidden
    />
  )
}

function MoonGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Moon02Icon"
      lucide="MoonIcon"
      tabler="IconMoon"
      phosphor="MoonIcon"
      remixicon="RiMoonLine"
      aria-hidden
    />
  )
}

function CardGlyph() {
  return (
    <IconPlaceholder
      hugeicons="CreditCardIcon"
      lucide="CreditCardIcon"
      tabler="IconCreditCard"
      phosphor="CreditCardIcon"
      remixicon="RiBankCardLine"
      aria-hidden
    />
  )
}

function SignOutGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Logout03Icon"
      lucide="LogOutIcon"
      tabler="IconLogout"
      phosphor="SignOutIcon"
      remixicon="RiLogoutBoxRLine"
      aria-hidden
    />
  )
}
