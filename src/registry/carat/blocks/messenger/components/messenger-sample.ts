import type { Reaction } from "@/registry/carat/ui/reactions"

export type Person = {
  id: string
  name: string
  /** The color of their name in a group. */
  className?: string
}

export type MessengerMessage = {
  id: string
  /** The id of a person, "me", or "note" for a line such as who joined. */
  from: string
  /** The line above the first message of a day. */
  day: string
  time: string
  text?: string
  photo?: { src: string; alt: string; width: number; height: number }
  file?: { name: string; detail: string; href: string }
  voice?: {
    src: string | (() => string | Promise<string>)
    duration: number
    peaks: number[]
    unheard?: boolean
  }
  money?: {
    type: "received" | "sent" | "request"
    amount: string
    note: string
    /** For a request. The buttons are there until then. */
    answered?: boolean
  }
  /** For your own messages. */
  status?: "sending" | "sent" | "read" | "failed"
  edited?: boolean
  /** The id of the message it answers. */
  replyTo?: string
  reactions?: Reaction[]
}

export type MessengerChat = {
  id: string
  name: string
  /** Everyone but you. More than one makes it a group. */
  people: Person[]
  /** The address of a picture. Without one it shows the first letter. */
  picture?: string
  online?: boolean
  /** Under the name, when nobody is online or typing. */
  detail: string
  pinned?: boolean
  muted?: boolean
  /** For a channel, where only others write. */
  readOnly?: boolean
  unread?: number
  draft?: string
  /** The id of the message that stays in sight. */
  pinnedMessage?: string
  /** The id of who is typing. */
  typing?: string
  messages: MessengerMessage[]
}

export type SendRequest = {
  chat: MessengerChat
  message: MessengerMessage
}

export type SendUpdate = {
  /** What happened to the message that was sent. */
  status?: "sent" | "read"
  /** The id of who is typing, or null when they stop. */
  typing?: string | null
  /** A message that came back. */
  message?: MessengerMessage
}

/** Sends a message, and gives what happens after it. Throw when it fails. */
export type SendMessage = (request: SendRequest) => AsyncIterable<SendUpdate>

// Your data goes here.

const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">${body}</svg>`
  )}`

const sea = svg(
  `<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#7ab2de"/><stop offset=".6" stop-color="#fad6b2"/><stop offset="1" stop-color="#f7be96"/></linearGradient></defs><path fill="url(#a)" d="M0 0h480v300H0z"/><circle cx="327" cy="120" r="30" fill="#fff3dc"/><ellipse cx="120" cy="300" rx="216" ry="135" fill="#788caa"/><ellipse cx="396" cy="315" rx="228" ry="135" fill="#546c90"/><ellipse cx="264" cy="348" rx="312" ry="120" fill="#304668"/>`
)

const evening = svg(
  `<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffcf87"/><stop offset=".55" stop-color="#d9738c"/><stop offset="1" stop-color="#4b4fa3"/></linearGradient></defs><path fill="url(#a)" d="M0 0h480v300H0z"/>`
)

/** A few soft notes, so there is something to hear without a file. */
function makeSound(seconds: number) {
  const rate = 8000
  const length = Math.round(seconds * rate)
  const view = new DataView(new ArrayBuffer(44 + length))
  const write = (at: number, text: string) =>
    [...text].forEach((letter, index) =>
      view.setUint8(at + index, letter.charCodeAt(0))
    )
  write(0, "RIFF")
  view.setUint32(4, 36 + length, true)
  write(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  write(36, "data")
  view.setUint32(40, length, true)
  const notes = [392, 440, 523, 440, 349, 392, 523, 587]
  for (let index = 0; index < length; index++) {
    const time = index / rate
    const step = time / 0.35
    const tone = notes[Math.floor(step) % notes.length]
    const loud = Math.sin(Math.PI * (step % 1)) ** 2 * 0.25
    view.setUint8(
      44 + index,
      128 + 127 * loud * Math.sin(2 * Math.PI * tone * time)
    )
  }
  return URL.createObjectURL(new Blob([view], { type: "audio/wav" }))
}

const peaks = [
  0.1, 0.25, 0.4, 0.7, 0.55, 0.25, 0.15, 0.3, 0.6, 0.9, 0.7, 0.4, 0.2, 0.1, 0.3,
  0.55, 0.8, 1, 0.65, 0.35, 0.25, 0.45, 0.75, 0.5, 0.3, 0.15, 0.3, 0.2, 0.1,
  0.08,
]

const sara: Person = { id: "sara", name: "Sara" }
const nima: Person = {
  id: "nima",
  name: "Nima",
  className: "text-[color:var(--success,var(--primary))]",
}
const mina: Person = {
  id: "mina",
  name: "Mina",
  className: "text-[color:var(--warning,var(--primary))]",
}
const reza: Person = { id: "reza", name: "Reza" }

const today = "Today"

export const sampleChats: MessengerChat[] = [
  {
    id: "trip",
    name: "Weekend trip",
    people: [nima, mina, reza, sara],
    picture: evening,
    detail: "5 people, 2 online",
    pinned: true,
    unread: 2,
    pinnedMessage: "t0",
    messages: [
      {
        id: "t0",
        from: "nima",
        day: "Yesterday",
        time: "17:02",
        text: "Train at 9:00, platform 4",
      },
      {
        id: "t1",
        from: "note",
        day: today,
        time: "12:00",
        text: "Mina joined the group",
      },
      {
        id: "t2",
        from: "nima",
        day: today,
        time: "12:20",
        text: "I booked the train",
      },
      {
        id: "t3",
        from: "nima",
        day: today,
        time: "12:20",
        text: "We leave on Friday at nine",
        reactions: [
          { emoji: "👍", count: 4, mine: true },
          { emoji: "🎉", count: 2 },
        ],
      },
      {
        id: "t4",
        from: "me",
        day: today,
        time: "12:25",
        text: "Great, I will bring snacks",
        status: "read",
      },
      {
        id: "t5",
        from: "mina",
        day: today,
        time: "12:40",
        voice: {
          src: () => makeSound(8),
          duration: 8,
          peaks,
          unheard: true,
        },
      },
      {
        id: "t6",
        from: "nima",
        day: today,
        time: "12:44",
        text: "Who has the tent?",
      },
    ],
  },
  {
    id: "sara",
    name: "Sara",
    people: [sara],
    online: true,
    detail: "Last seen today",
    messages: [
      {
        id: "s1",
        from: "sara",
        day: today,
        time: "12:36",
        text: "Hey! Are we still on for tonight?",
      },
      {
        id: "s2",
        from: "sara",
        day: today,
        time: "12:36",
        text: "I can be there at seven",
      },
      {
        id: "s3",
        from: "me",
        day: today,
        time: "12:38",
        text: "Seven is perfect",
        status: "read",
        replyTo: "s2",
        reactions: [{ emoji: "❤️", count: 1 }],
      },
      {
        id: "s4",
        from: "sara",
        day: today,
        time: "12:40",
        text: "This place, by the sea",
        photo: {
          src: sea,
          alt: "Hills by the sea in the evening",
          width: 480,
          height: 300,
        },
      },
      {
        id: "s5",
        from: "sara",
        day: today,
        time: "12:41",
        money: { type: "received", amount: "25 USDT", note: "For dinner" },
      },
      {
        id: "s6",
        from: "me",
        day: today,
        time: "12:41",
        text: "Thank you! On my way",
        status: "read",
      },
    ],
  },
  {
    id: "nima",
    name: "Nima",
    people: [nima],
    online: true,
    detail: "Last seen today",
    unread: 1,
    messages: [
      {
        id: "n1",
        from: "me",
        day: today,
        time: "12:10",
        file: {
          name: "tickets.txt",
          detail: "1 KB",
          href: "data:,Friday%209:00",
        },
        status: "read",
      },
      {
        id: "n2",
        from: "nima",
        day: today,
        time: "12:30",
        money: {
          type: "request",
          amount: "12.50 USDT",
          note: "For the taxi",
        },
      },
    ],
  },
  {
    id: "mina",
    name: "Mina",
    people: [mina],
    detail: "Last seen at 11:20",
    draft: "I will call you when",
    messages: [
      {
        id: "m1",
        from: "mina",
        day: today,
        time: "11:02",
        text: "Can you call me later?",
      },
    ],
  },
  {
    id: "reza",
    name: "Reza",
    people: [reza],
    detail: "Last seen yesterday",
    messages: [
      {
        id: "r1",
        from: "reza",
        day: today,
        time: "9:12",
        text: "The papers are on your table",
      },
      {
        id: "r2",
        from: "me",
        day: today,
        time: "9:15",
        text: "Thanks, got it",
        status: "sent",
      },
    ],
  },
  {
    id: "news",
    name: "Carat news",
    people: [{ id: "news", name: "Carat news" }],
    detail: "Channel",
    readOnly: true,
    muted: true,
    unread: 14,
    messages: [
      {
        id: "c1",
        from: "news",
        day: "Sunday",
        time: "10:00",
        text: "Version 2 is here",
      },
    ],
  },
]

const answers = [
  "Sounds good!",
  "Haha, yes 😄",
  "Let me look, one moment. I will write to you as soon as I know",
  "Perfect, see you then",
]

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time))

/** The time as it stands under a message. */
export const getTime = () =>
  new Intl.DateTimeFormat("en-GB", { timeStyle: "short" }).format(new Date())

/**
 * Acts like a server and the person behind it. A message with the word
 * "offline" does not arrive.
 */
export async function* sampleSend({
  chat,
  message,
}: SendRequest): AsyncGenerator<SendUpdate> {
  await wait(600)
  if (message.text?.toLowerCase().includes("offline"))
    throw new Error("There is no connection.")
  yield { status: "sent" }
  await wait(900)
  yield { status: "read" }
  // Nobody has to answer a payment.
  if (message.money) return
  const person = chat.people[0]
  await wait(500)
  yield { typing: person.id }
  await wait(1800)
  yield {
    typing: null,
    message: {
      id: crypto.randomUUID(),
      from: person.id,
      day: today,
      time: getTime(),
      text: answers[chat.messages.length % answers.length],
    },
  }
}
