"use client"

import * as React from "react"

import { iconLibraries, type IconLibraryName } from "@/lib/icon-libraries"
import { AmountShowcase } from "@/components/amount-showcase"
import { AvatarShowcase } from "@/components/avatar-showcase"
import { BadgeShowcase } from "@/components/badge-showcase"
import { ButtonShowcase } from "@/components/button-showcase"
import { CardShowcase } from "@/components/card-showcase"
import { ChoiceShowcase } from "@/components/choice-showcase"
import { ConnectShowcase } from "@/components/connect-showcase"
import { DashboardShowcase } from "@/components/dashboard-showcase"
import { DataShowcase } from "@/components/data-showcase"
import { DialogShowcase } from "@/components/dialog-showcase"
import { FormShowcase } from "@/components/form-showcase"
import { IconLibraryProvider } from "@/components/icon-placeholder"
import { InputShowcase } from "@/components/input-showcase"
import { ItemShowcase } from "@/components/item-showcase"
import { MenuShowcase } from "@/components/menu-showcase"
import { NavigationShowcase } from "@/components/navigation-showcase"
import { PasscodeShowcase } from "@/components/passcode-showcase"
import { PopoverShowcase } from "@/components/popover-showcase"
import { ReceiveShowcase } from "@/components/receive-showcase"
import { SelectShowcase } from "@/components/select-showcase"
import { SiteShowcase } from "@/components/site-showcase"
import { SkeletonShowcase } from "@/components/skeleton-showcase"
import { StatusShowcase } from "@/components/status-showcase"
import { SwitchShowcase } from "@/components/switch-showcase"
import { TabsShowcase } from "@/components/tabs-showcase"
import { ToastShowcase } from "@/components/toast-showcase"
import { TokenListShowcase } from "@/components/token-list-showcase"
import { TransactionsShowcase } from "@/components/transactions-showcase"
import { WalletShowcase } from "@/components/wallet-showcase"
import { Button } from "@/registry/carat/ui/button"

export function Showcase() {
  const [library, setLibrary] = React.useState<IconLibraryName>("hugeicons")

  return (
    <IconLibraryProvider value={library}>
      <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-12 sm:px-8 sm:py-20">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="text-[30px]/[38px] font-extrabold">Carat</h1>
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mb-2 text-[13px]/[18px] font-bold text-muted-foreground">
              Icons
            </legend>
            {Object.entries(iconLibraries).map(([name, title]) => (
              <Button
                key={name}
                size="sm"
                variant={name === library ? "soft" : "ghost"}
                aria-pressed={name === library}
                onClick={() => setLibrary(name as IconLibraryName)}
              >
                {title}
              </Button>
            ))}
          </fieldset>
        </header>
        <ButtonShowcase />
        <InputShowcase />
        <AmountShowcase />
        <TokenListShowcase />
        <PasscodeShowcase />
        <ReceiveShowcase />
        <TransactionsShowcase />
        <SelectShowcase />
        <ChoiceShowcase />
        <SwitchShowcase />
        <FormShowcase />
        <TabsShowcase />
        <CardShowcase />
        <ItemShowcase />
        <DialogShowcase />
        <MenuShowcase />
        <PopoverShowcase />
        <BadgeShowcase />
        <AvatarShowcase />
        <SkeletonShowcase />
        <ToastShowcase />
        <StatusShowcase />
        <DataShowcase />
        <NavigationShowcase />
        <SiteShowcase />
        <DashboardShowcase />
        <WalletShowcase />
        <ConnectShowcase />
      </main>
    </IconLibraryProvider>
  )
}
