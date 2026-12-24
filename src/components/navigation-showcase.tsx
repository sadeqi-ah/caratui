"use client"

import * as React from "react"

import {
  Bell,
  Globe,
  More,
  Search,
  Swap,
  Wallet,
} from "@/components/example-icons"
import { Example, ExampleSection, Screen } from "@/components/example-section"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { BottomBar, BottomBarItem } from "@/registry/carat/ui/bottom-bar"
import { Button } from "@/registry/carat/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/registry/carat/ui/item"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderStart,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"
import {
  Step,
  StepDescription,
  Steps,
  StepsBar,
  StepTitle,
  type StepStatus,
} from "@/registry/carat/ui/steps"

const places = [
  { name: "Wallet", fa: "کیف پول", icon: <Wallet /> },
  { name: "Swap", fa: "تبدیل", icon: <Swap /> },
  { name: "Explore", fa: "کاوش", icon: <Globe /> },
  { name: "Activity", fa: "فعالیت", icon: <Bell />, badge: 3 },
  { name: "Search", fa: "جستجو", icon: <Search />, badge: true },
]

export function NavigationShowcase() {
  return (
    <ExampleSection title="Bottom bar, Page header, Steps">
      {() => (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Example title="A page with a bar at both ends">
            <Phone count={4} />
          </Example>
          <Example title="From right to left, whose account it is">
            <div dir="rtl" lang="fa">
              <Phone count={5} fa />
            </div>
          </Example>
          <Example title="A large title, which has the actions next to it on computers">
            <Screen className="pb-4">
              <PageHeader size="lg">
                <PageHeaderStart>
                  <PageHeaderBack />
                </PageHeaderStart>
                <PageHeaderContent>
                  <PageHeaderTitle>Activity</PageHeaderTitle>
                  <PageHeaderDescription>All your wallets</PageHeaderDescription>
                </PageHeaderContent>
                <PageHeaderActions>
                  <Button size="sm" variant="secondary">
                    Export
                  </Button>
                </PageHeaderActions>
              </PageHeader>
            </Screen>
          </Example>
          <Example title="Steps">
            <Flow />
          </Example>
        </div>
      )}
    </ExampleSection>
  )
}

function Phone({ count, fa = false }: { count: number; fa?: boolean }) {
  const [place, setPlace] = React.useState("Wallet")
  const text = (en: string, persian: string) => (fa ? persian : en)

  return (
    <Screen>
      <div className="h-full overflow-y-auto pb-28">
        <PageHeader>
          <PageHeaderStart>
            {fa ? (
              <>
                <Avatar className="size-9">
                  <AvatarFallback>ع</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-base/5 font-semibold">کیف پول من</span>
                  <span dir="ltr" className="text-xs/4 text-muted-foreground">
                    UQAb…x7Qe
                  </span>
                </div>
              </>
            ) : (
              <PageHeaderBack />
            )}
          </PageHeaderStart>
          {!fa && (
            <PageHeaderContent>
              <PageHeaderTitle>{place}</PageHeaderTitle>
              <PageHeaderDescription>Updated just now</PageHeaderDescription>
            </PageHeaderContent>
          )}
          <PageHeaderActions>
            <Button
              size="icon-sm"
              variant="ghost"
              className="-me-1.5"
              aria-label={text("More", "بیشتر")}
            >
              <More />
            </Button>
          </PageHeaderActions>
        </PageHeader>
        <div className="px-4 pt-2">
          <ItemGroup>
            {Array.from({ length: 12 }, (_, index) => (
              <Item key={index}>
                <ItemContent>
                  <ItemTitle>{text("alex.ton", "علی")}</ItemTitle>
                  <ItemDescription>{text("Sent", "ارسال شد")}</ItemDescription>
                </ItemContent>
                <ItemContent>
                  <ItemTitle dir="ltr">−{index + 1} GRAM</ItemTitle>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </div>
      </div>
      <BottomBar aria-label={text("Main", "اصلی")}>
        {places.slice(0, count).map(({ name, fa: persian, icon, badge }) => (
          <BottomBarItem
            key={name}
            active={name === place}
            icon={icon}
            badge={badge}
            onClick={() => setPlace(name)}
          >
            {text(name, persian)}
          </BottomBarItem>
        ))}
      </BottomBar>
    </Screen>
  )
}

const parts = [
  { title: "Signed", description: "14:32" },
  { title: "Confirming", description: "Usually takes 10 seconds" },
  { title: "Received by alex.ton" },
]

function Flow() {
  const [step, setStep] = React.useState(2)
  const status = (index: number): StepStatus =>
    index + 1 < step ? "done" : index + 1 === step ? "working" : "upcoming"

  return (
    <div className="flex flex-col gap-6">
      <StepsBar value={step} count={4} label="Check your words" />
      <Steps>
        {parts.map(({ title, description }, index) => (
          <Step key={title} status={status(index)}>
            <StepTitle>{title}</StepTitle>
            {description && <StepDescription>{description}</StepDescription>}
          </Step>
        ))}
      </Steps>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
        >
          Back
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={step === 4}
          onClick={() => setStep(step + 1)}
        >
          Next
        </Button>
      </div>
      <Steps dir="rtl" lang="fa">
        <Step status="done" statusLabel="انجام شد">
          <StepTitle>امضا شد</StepTitle>
        </Step>
        <Step status="current">
          <StepTitle>کلمه‌ها را بررسی کنید</StepTitle>
          <StepDescription>سه کلمه از ۲۴ کلمه</StepDescription>
        </Step>
        <Step status="failed" statusLabel="ناموفق">
          <StepTitle>تأیید نشد</StepTitle>
          <StepDescription>کارمزد شبکه کم بود</StepDescription>
        </Step>
      </Steps>
    </div>
  )
}
