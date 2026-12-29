import type { Metadata } from "next"
import Link from "next/link"

import { Appear } from "@/components/site/appear"
import { BlockPicture } from "@/components/site/block-picture"
import { blocks } from "@/docs/pages"
import { pageMetadata } from "@/lib/site"
import { cn } from "@/lib/utils"

export const metadata: Metadata = pageMetadata({
  title: "Blocks",
  description: "Whole pages with sample data, for wallets, assistants, shops and other apps.",
  path: "/blocks",
  image: "blocks",
})

const groups = [
  {
    title: "For a wallet",
    names: ["wallet-home", "swap", "send", "transaction-history"],
    className: "md:grid-cols-3 md:*:first:col-span-full",
  },
  {
    title: "For TON Connect",
    names: ["connect-wallet", "wallet-requests"],
    className: "md:grid-cols-2",
  },
  { title: "For an assistant", names: ["chat"], className: "" },
  { title: "For messages", names: ["messenger"], className: "" },
  { title: "For a shop", names: ["dashboard"], className: "" },
  {
    title: "For any app",
    names: ["sign-in", "settings"],
    className: "md:grid-cols-2",
  },
]

/** The moment that shows best what a block does, where that is not its start. */
const scenes: Record<string, string> = {
  send: "send-amount",
  "transaction-history": "history",
  "connect-wallet": "connect-open",
  "wallet-requests": "request-open",
}

// So a new block cannot be forgotten here.
const grouped = groups.flatMap(({ names }) => names)
for (const { name } of blocks)
  if (!grouped.includes(name)) throw new Error(`${name} is in no group`)

export default function BlocksPage() {
  return (
    <main className="animate-page-in mx-auto flex w-full max-w-7xl flex-col gap-16 px-4 pt-10 pb-24 sm:px-6 sm:pt-14">
      <header className="flex flex-col gap-3">
        <h1 className="text-[2.5rem]/12 font-extrabold">Blocks</h1>
        <p className="text-[19px]/7 font-medium text-pretty text-muted-foreground">
          Whole pages with sample data. Try them here, add one, then make it yours.
        </p>
      </header>
      {groups.map(({ title, names, className }) => (
        <section
          key={title}
          aria-label={title}
          className="flex flex-col gap-6"
        >
          <h2 className="text-[26px]/8.5 font-extrabold">{title}</h2>
          <ul
            className={cn("grid grid-cols-1 gap-x-6 gap-y-10", className)}
          >
            {names.map((name) => (
              <Appear
                key={name}
                as="li"
                className="flex min-w-0 flex-col gap-4"
              >
                <BlockCard name={name} />
              </Appear>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}

function BlockCard({ name }: { name: string }) {
  const block = blocks.find((block) => block.name === name)
  if (!block) throw new Error(`There is no block ${name}`)

  return (
    <>
      <div className="overflow-hidden rounded-[32px] bg-primary-tint sm:rounded-[40px]">
        {name === "wallet-home" ? (
          <WalletStage />
        ) : name === "dashboard" || name === "chat" || name === "messenger" ? (
          <DashboardStage name={name} />
        ) : (
          <PhoneStage
            name={scenes[name] ?? name}
            // The sheet is at the bottom of the phone, so all of it has to show.
            whole={name === "connect-wallet" || name === "wallet-requests"}
          />
        )}
      </div>
      <div className="flex flex-col gap-1 px-2">
        <h3 className="text-xl/7 font-extrabold">
          <Link
            href={block.href}
            className="rounded-lg outline-offset-4 outline-ring transition-colors duration-150 hover:text-link focus-visible:outline-2"
          >
            {block.title}
          </Link>
        </h3>
        <p className="text-pretty text-muted-foreground">{block.description}</p>
      </div>
    </>
  )
}

function PhoneStage({ name, whole = false }: { name: string; whole?: boolean }) {
  return (
    <div
      className={cn("px-6 pt-8 lg:pt-10", !whole && "h-100 md:h-76 lg:h-120")}
    >
      <div className="mx-auto max-w-93.5">
        <BlockPicture
          name={name}
          width={374}
          height={whole ? 600 : 748}
          className="rounded-t-[32px]"
        />
      </div>
    </div>
  )
}

/** On a computer and on a phone, next to each other where there is room. */
function WalletStage() {
  return (
    <>
      <div className="md:hidden">
        <PhoneStage name="wallet-home" />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_24%] items-center gap-6 p-8 max-md:hidden lg:p-11">
        <BlockPicture
          name="wallet-home"
          width={1280}
          height={720}
          className="rounded-[32px]"
        />
        <BlockPicture
          name="wallet-home"
          width={374}
          height={748}
          className="rounded-[40px]"
        />
      </div>
    </>
  )
}

/** A page that needs the width of a computer. */
function DashboardStage({ name }: { name: string }) {
  return (
    <>
      <div className="md:hidden">
        <PhoneStage name={name} />
      </div>
      <div
        className={cn(
          "px-8 pt-8 max-md:hidden lg:px-14 lg:pt-12",
          // Chats have their field at the end, so all of it has to show.
          name === "dashboard" && "h-110 lg:h-150"
        )}
      >
        <BlockPicture
          name={name}
          width={1120}
          // It is a still picture, so messages that scroll away stay hidden.
          height={{ dashboard: 820, messenger: 720 }[name] ?? 600}
          className="rounded-t-[32px]"
        />
      </div>
    </>
  )
}
