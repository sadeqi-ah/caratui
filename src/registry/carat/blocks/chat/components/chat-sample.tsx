import type { Source } from "@/registry/carat/ui/sources"
import type { ToolCallStatus } from "@/registry/carat/ui/tool-call"

export type Answer = {
  /** What it does before the first word. */
  status?: string
  thought?: {
    label: string
    steps: {
      kind: "search" | "change" | "money"
      title: string
      text: string
    }[]
  }
  tool?: {
    name: string
    detail: string
    status: ToolCallStatus
    asked?: string
    came?: string
  }
  text?: string
  rows?: { name: string; value: string }[]
  sources?: Source[]
  /** Something it may only do when people allow it. */
  approval?: {
    title: string
    to: string
    fee: string
    result?: { allowed: boolean; text: string }
  }
  /** What people could ask next. */
  next?: string[]
}

export type AnswerRequest = {
  question: string
  /** The names of the files that came with it. */
  files: string[]
  model: string
  /** Stops when people press Stop. Pass it to your fetch. */
  signal: AbortSignal
}

/** Gives the parts of an answer as they arrive. Later ones replace earlier ones. */
export type GetAnswer = (request: AnswerRequest) => AsyncIterable<Answer>

// Your data goes here.
export const models = [
  { value: "fast", label: "Fast", description: "Short questions, at once" },
  { value: "balanced", label: "Balanced", description: "Good for most things" },
  {
    value: "deep",
    label: "Deep",
    description: "Thinks longer, up to a minute",
  },
]

const food: Answer = {
  thought: {
    label: "Thought for 8 seconds",
    steps: [
      {
        kind: "search",
        title: "Found the payments of December",
        text: "38 of them are food",
      },
      {
        kind: "change",
        title: "Changed euros to dollars",
        text: "With the rate of each day",
      },
      {
        kind: "money",
        title: "Compared with November",
        text: "$470 in that month",
      },
    ],
  },
  tool: {
    name: "Search payments",
    detail: "38 payments",
    status: "done",
    asked: 'category: "food"\nmonth: "2026-12"',
    came: "38 payments, $412.00",
  },
  text: "You spent $412 on food in December. That is $58 less than in November, mostly because of fewer restaurants.",
  rows: [
    { name: "Groceries", value: "$236" },
    { name: "Restaurants", value: "$131" },
    { name: "Coffee", value: "$45" },
  ],
  next: [
    "Compare with November",
    "Only restaurants",
    "Why did the rate change?",
  ],
}

const rate: Answer = {
  thought: {
    label: "Thought for 3 seconds",
    steps: [
      {
        kind: "search",
        title: "Read three pages",
        text: "From today and yesterday",
      },
    ],
  },
  text: "The rate changed at noon, after the central bank gave its new numbers. Most shops follow it within a day, so prices can still move tomorrow.",
  sources: [
    { title: "Rates of 12 December", href: "https://bank.example/rates" },
    { title: "Why prices moved today", href: "https://news.example/prices" },
    { title: "How shops set a rate", href: "https://reports.example/shops" },
  ],
  next: ["Will it change again?", "Send 25 USDT to Sara"],
}

const send: Answer = {
  text: "Sure. Look at it once more before it goes.",
  approval: { title: "Send 25 USDT?", to: "sara.ton", fee: "0.05 GRAM" },
}

const other: Answer = {
  text: "This is a sample answer. Connect your model, and it answers here.",
  next: ["How much did I spend on food?", "Send 25 USDT to Sara"],
}

export type ChatMessage =
  | { id: string; from: "user"; text: string; files: string[] }
  | {
      id: string
      from: "assistant"
      state: "writing" | "done" | "stopped" | "failed"
      answer: Answer
    }

export type ChatTalk = {
  id: string
  title: string
  group: string
  messages: ChatMessage[]
}

const talk = (
  id: string,
  title: string,
  group: string,
  question: string,
  answer: Answer
): ChatTalk => ({
  id,
  title,
  group,
  messages: [
    { id: `${id}-1`, from: "user", text: question, files: [] },
    { id: `${id}-2`, from: "assistant", state: "done", answer },
  ],
})

export const sampleTalks: ChatTalk[] = [
  talk(
    "food",
    "Food in December",
    "Today",
    "How much did I spend on food in December?",
    food
  ),
  talk(
    "sara",
    "Send to Sara",
    "Today",
    "Send 25 USDT to Sara for dinner",
    send
  ),
  talk(
    "rate",
    "Why the rate changed",
    "This week",
    "Why did the rate change today?",
    rate
  ),
]

const wait = (time: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
    const stop = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop)
      resolve()
    }, time)
    signal.addEventListener("abort", stop, { once: true })
  })

/** Acts like a model that thinks, searches and writes. */
export async function* sampleAnswer({
  question,
  model,
  signal,
}: AnswerRequest): AsyncGenerator<Answer> {
  const full = /\bsend\b/i.test(question)
    ? send
    : /\brate\b|\bprices?\b/i.test(question)
      ? rate
      : /spen[dt]|food|money|november|restaurant/i.test(question)
        ? food
        : other
  const pace = { fast: 0.4, deep: 1.6 }[model] ?? 1

  yield { status: "Thinking" }
  await wait(900 * pace, signal)
  if (full.tool) {
    const { name } = full.tool
    yield {
      status: "Looking at your payments",
      tool: { name, detail: "Looking at December", status: "running" },
    }
    await wait(1400 * pace, signal)
  }
  const { text = "", thought, tool } = full
  const words = text.split(" ")
  for (let count = 1; count <= words.length; count++) {
    yield { thought, tool, text: words.slice(0, count).join(" ") }
    await wait(45, signal)
  }
  yield full
}
