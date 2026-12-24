"use client"

import { Bell, Globe, Settings, Swap, Wallet } from "@/components/example-icons"
import { Quote } from "@/registry/carat/components/quote"
import {
  TokenAmount,
  TokenAmountAction,
  TokenAmountContent,
  TokenAmountHeader,
  TokenAmountInput,
  TokenAmountLabel,
  TokenAmountNote,
  TokenPicker,
  TokenSwap,
  TokenSwapButton,
} from "@/registry/carat/components/token-amount"
import { Avatar, AvatarFallback } from "@/registry/carat/ui/avatar"
import { BottomBar, BottomBarItem } from "@/registry/carat/ui/bottom-bar"
import { Button } from "@/registry/carat/ui/button"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderTitle,
} from "@/registry/carat/ui/page-header"

function Token({ symbol }: { symbol: string }) {
  return (
    <TokenPicker aria-label={`توکن: ${symbol}`}>
      <Avatar size="sm">
        <AvatarFallback>{symbol[0]}</AvatarFallback>
      </Avatar>
      {symbol}
    </TokenPicker>
  )
}

/** A swap in Persian. Show it from right to left. */
export default function SwapPersianScene() {
  return (
    <div lang="fa" className="min-h-dvh">
      <PageHeader>
        <PageHeaderContent>
          <PageHeaderTitle>تبدیل</PageHeaderTitle>
          <PageHeaderDescription>
            نرخ هر ۱۰ ثانیه تازه می‌شود
          </PageHeaderDescription>
        </PageHeaderContent>
        <PageHeaderActions>
          <Button size="icon-sm" variant="ghost" aria-label="تنظیمات">
            <Settings />
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <div className="flex flex-col gap-4 px-4 pt-2">
        <TokenSwap>
          <TokenAmount>
            <TokenAmountHeader>
              <TokenAmountLabel htmlFor="pay">می‌پردازید</TokenAmountLabel>
              <TokenAmountAction>
                همه: <bdi dir="ltr">1,204.50</bdi>
              </TokenAmountAction>
            </TokenAmountHeader>
            <TokenAmountContent>
              <TokenAmountInput id="pay" value="125.5" onValueChange={() => {}} />
              <Token symbol="GRAM" />
            </TokenAmountContent>
            <TokenAmountNote>
              <bdi dir="ltr">≈ $62.75</bdi>
            </TokenAmountNote>
          </TokenAmount>
          <TokenAmount>
            <TokenAmountHeader>
              <TokenAmountLabel htmlFor="get">می‌گیرید</TokenAmountLabel>
              <span className="text-muted-foreground">
                موجودی: <bdi dir="ltr">540</bdi>
              </span>
            </TokenAmountHeader>
            <TokenAmountContent>
              <TokenAmountInput
                id="get"
                readOnly
                value="62.56"
                onValueChange={() => {}}
              />
              <Token symbol="USDT" />
            </TokenAmountContent>
            <TokenAmountNote>
              <bdi dir="ltr">≈ $62.56</bdi>
            </TokenAmountNote>
          </TokenAmount>
          <TokenSwapButton aria-label="جابه‌جایی دو توکن" />
        </TokenSwap>
        <Quote rate="1 GRAM ≈ 0.4985 USDT" />
        <Button size="lg">تبدیل</Button>
      </div>
      <BottomBar aria-label="بخش‌ها">
        <BottomBarItem icon={<Wallet />}>کیف پول</BottomBarItem>
        <BottomBarItem icon={<Swap />} active>
          تبدیل
        </BottomBarItem>
        <BottomBarItem icon={<Globe />}>کاوش</BottomBarItem>
        <BottomBarItem icon={<Bell />}>فعالیت</BottomBarItem>
      </BottomBar>
    </div>
  )
}
