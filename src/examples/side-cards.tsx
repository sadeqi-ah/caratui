import { Globe, Settings, Wallet } from "@/components/example-icons"
import {
  AccountCard,
  SideCards,
  SideCardsLayout,
  SideCardsMain,
  SideMenu,
  SideMenuItem,
  SummaryCard,
  SummaryCardCaption,
  SummaryCardPicker,
  SummaryCardValue,
} from "@/registry/carat/ui/side-cards"

export default function SideCardsExample() {
  return (
    <SideCardsLayout className="w-full">
      <SideCards footer={<AccountCard name="Sara Lind" description="Owner" />}>
        <SummaryCard>
          <SummaryCardValue>$12,480.50</SummaryCardValue>
          <SummaryCardCaption>Received this month</SummaryCardCaption>
          <SummaryCardPicker media="N" value="$12,480.50">
            Nova Shop
          </SummaryCardPicker>
        </SummaryCard>
        <SideMenu>
          <SideMenuItem href="#overview" icon={<Globe />} active>
            Overview
          </SideMenuItem>
          <SideMenuItem href="#payments" icon={<Wallet />} value="248">
            Payments
          </SideMenuItem>
          <SideMenuItem href="#settings" icon={<Settings />}>
            Settings
          </SideMenuItem>
        </SideMenu>
      </SideCards>
      <SideCardsMain>
        <h1 className="px-4 py-3 text-2xl font-extrabold">Overview</h1>
      </SideCardsMain>
    </SideCardsLayout>
  )
}
