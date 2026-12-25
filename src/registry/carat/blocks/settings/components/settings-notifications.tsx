"use client"

import * as React from "react"

import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  Problem,
  RowIcon,
  SavedSwitch,
} from "@/registry/carat/blocks/settings/components/settings-parts"
import type {
  Channel,
  Notifications,
  SettingsActions,
} from "@/registry/carat/blocks/settings/components/settings-sample"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/registry/carat/ui/item"

const channels: { id: Channel; label: string }[] = [
  { id: "email", label: "Email" },
  { id: "phone", label: "Phone" },
]

/** Each switch saves itself. */
export function SettingsNotifications({
  notifications: { topics, news, quietHours },
  actions,
}: {
  notifications: Notifications
  actions: SettingsActions
}) {
  const [problem, setProblem] = React.useState<string | null>(null)

  return (
    <div className="flex flex-col gap-3">
      {/* The switches have whole names of their own. */}
      <div
        aria-hidden
        className="flex px-4 text-[13px]/[18px] font-bold text-muted-foreground"
      >
        <span className="flex-1">What</span>
        {channels.map(({ id, label }) => (
          <span key={id} className="w-14 text-end">
            {label}
          </span>
        ))}
      </div>
      <ItemGroup>
        {topics.map((topic) => (
          <Item key={topic.id}>
            <ItemContent>
              <ItemTitle>{topic.title}</ItemTitle>
              <ItemDescription>{topic.text}</ItemDescription>
            </ItemContent>
            <ItemActions className="gap-0">
              {channels.map(({ id, label }) => (
                <span key={id} className="flex w-14 justify-end">
                  <SavedSwitch
                    aria-label={`${topic.title}, ${label}`}
                    defaultChecked={topic[id]}
                    save={(on) => actions.setTopic(topic.id, id, on)}
                    onProblem={setProblem}
                  />
                </span>
              ))}
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
      <ItemGroup>
        <Item>
          <ItemContent>
            <ItemTitle>Sign-in from a new place</ItemTitle>
            <ItemDescription>Always on, to keep you safe</ItemDescription>
          </ItemContent>
          <ItemActions>
            <IconPlaceholder
              hugeicons="SquareLock02Icon"
              lucide="LockIcon"
              tabler="IconLock"
              phosphor="LockIcon"
              remixicon="RiLockLine"
              aria-hidden
              className="size-5"
            />
          </ItemActions>
        </Item>
        <Item asChild>
          <label>
            <ItemContent>
              <ItemTitle>News and tips</ItemTitle>
              <ItemDescription>About twice a month</ItemDescription>
            </ItemContent>
            <ItemActions>
              <SavedSwitch
                defaultChecked={news}
                save={actions.setNews}
                onProblem={setProblem}
              />
            </ItemActions>
          </label>
        </Item>
      </ItemGroup>
      <ItemGroup>
        <Item asChild>
          <label>
            <RowIcon>
              <IconPlaceholder
                hugeicons="Moon02Icon"
                lucide="MoonIcon"
                tabler="IconMoon"
                phosphor="MoonIcon"
                remixicon="RiMoonLine"
                aria-hidden
              />
            </RowIcon>
            <ItemContent>
              <ItemTitle>Quiet hours</ItemTitle>
              <ItemDescription>
                <bdi dir="ltr">22:00 – 07:00</bdi>
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <SavedSwitch
                defaultChecked={quietHours}
                save={actions.setQuietHours}
                onProblem={setProblem}
              />
            </ItemActions>
          </label>
        </Item>
      </ItemGroup>
      <Problem>{problem}</Problem>
    </div>
  )
}
