import {
  Transaction,
  TransactionAmount,
  TransactionAmounts,
  TransactionComment,
  TransactionContent,
  TransactionDescription,
  TransactionGroup,
  TransactionList,
  TransactionTitle,
  TransactionValue,
} from "@/registry/carat/components/transactions"
import { Tabs, TabsList, TabsTrigger } from "@/registry/carat/ui/tabs"

const words = {
  en: {
    dir: "ltr",
    filters: ["All", "Received", "Sent"],
    today: "Today",
    yesterday: "Yesterday",
    sending: "Sending…",
    received: "Received, 14:32",
    comment: "Thanks for lunch!",
    sent: "Sent, 11:08",
    swap: "Gram to Tether",
    swapped: "Swapped, 09:47",
    failed: "Failed, 10:15",
    notSent: "Not sent",
  },
  fa: {
    dir: "rtl",
    filters: ["همه", "دریافتی", "ارسالی"],
    today: "امروز",
    yesterday: "دیروز",
    sending: "در حال ارسال…",
    received: "دریافت شد، ۱۴:۳۲",
    comment: "بابت ناهار ممنون!",
    sent: "ارسال شد، ۱۱:۰۸",
    swap: "تبدیل به تتر",
    swapped: "تبدیل شد، ۰۹:۴۷",
    failed: "ناموفق، ۱۰:۱۵",
    notSent: "ارسال نشد",
  },
} as const

/** The same history in two languages, one in each direction. */
export function HistorySample({ language }: { language: keyof typeof words }) {
  const text = words[language]

  return (
    <Tabs
      defaultValue={text.filters[0]}
      dir={text.dir}
      lang={language}
      className="w-full"
    >
      <TabsList className="w-full" aria-label={text.filters[0]}>
        {text.filters.map((name) => (
          <TabsTrigger key={name} value={name}>
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      <TransactionList>
        <TransactionGroup label={text.today}>
          <Transaction type="sent" status="pending">
            <TransactionContent>
              <TransactionTitle>alex.ton</TransactionTitle>
              <TransactionDescription>{text.sending}</TransactionDescription>
            </TransactionContent>
            <Amounts amount="−25 GRAM" value="$12.50" />
          </Transaction>
          <Transaction type="received">
            <TransactionContent>
              <TransactionTitle>maria.ton</TransactionTitle>
              <TransactionDescription>{text.received}</TransactionDescription>
              <TransactionComment>{text.comment}</TransactionComment>
            </TransactionContent>
            <Amounts amount="+25 GRAM" value="$12.50" />
          </Transaction>
          <Transaction type="sent">
            <TransactionContent>
              <TransactionTitle>alex.ton</TransactionTitle>
              <TransactionDescription>{text.sent}</TransactionDescription>
            </TransactionContent>
            <Amounts amount="−120.5 GRAM" value="$60.25" />
          </Transaction>
          <Transaction type="swapped">
            <TransactionContent>
              <TransactionTitle>{text.swap}</TransactionTitle>
              <TransactionDescription>{text.swapped}</TransactionDescription>
            </TransactionContent>
            <Amounts amount="+49.80 USDT" value="−100 GRAM" />
          </Transaction>
        </TransactionGroup>
        <TransactionGroup label={text.yesterday}>
          <Transaction type="sent" status="failed">
            <TransactionContent>
              <TransactionTitle>alex.ton</TransactionTitle>
              <TransactionDescription>{text.failed}</TransactionDescription>
            </TransactionContent>
            <Amounts amount="−25 GRAM" value={text.notSent} />
          </Transaction>
        </TransactionGroup>
      </TransactionList>
    </Tabs>
  )
}

function Amounts({ amount, value }: { amount: string; value: string }) {
  return (
    <TransactionAmounts>
      <TransactionAmount>{amount}</TransactionAmount>
      <TransactionValue>
        <bdi>{value}</bdi>
      </TransactionValue>
    </TransactionAmounts>
  )
}
