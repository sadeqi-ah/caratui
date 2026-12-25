/** Nothing when it worked, or what to tell the person. */
export type Answer = Promise<string | void>

export type Profile = {
  name: string
  role: string
  email: string
  language: string
  timeZone: string
  /** An address, or a new picture as a data URL. */
  picture: string | null
}

export type Device = {
  id: string
  kind: "phone" | "computer"
  name: string
  /** When and where it was used last. */
  text: string
  /** The one that shows this page. */
  isThis?: boolean
}

export type Security = {
  /** Where the passkey is, or null without one. */
  passkey: string | null
  password: string
  hasSecondStep: boolean
  devices: Device[]
}

export type Channel = "email" | "phone"

export type Topic = {
  id: string
  title: string
  text: string
} & Record<Channel, boolean>

export type Notifications = {
  topics: Topic[]
  news: boolean
  quietHours: boolean
}

export type Theme = "light" | "dark" | "device"

export type SettingsData = {
  profile: Profile
  security: Security
  notifications: Notifications
  plan: string
}

/** What your server does. */
export type SettingsActions = {
  saveProfile: (profile: Profile) => Answer
  addPasskey: () => Answer
  changePassword: (current: string, next: string) => Answer
  setSecondStep: (on: boolean) => Answer
  signOutDevice: (id: string) => Answer
  signOutOthers: () => Answer
  setTopic: (id: string, channel: Channel, on: boolean) => Answer
  setNews: (on: boolean) => Answer
  setQuietHours: (on: boolean) => Answer
  deleteAccount: () => Answer
  signOut: () => Answer
}

// Your data goes here.
export const sampleData: SettingsData = {
  profile: {
    name: "Sara Lind",
    role: "owner",
    email: "sara@nova.example",
    language: "en",
    timeZone: "stockholm",
    picture: null,
  },
  security: {
    passkey: "On this phone",
    password: "Changed 3 months ago",
    hasSecondStep: true,
    devices: [
      {
        id: "1",
        kind: "phone",
        name: "iPhone",
        text: "This one, Stockholm",
        isThis: true,
      },
      {
        id: "2",
        kind: "computer",
        name: "Mac, Safari",
        text: "Yesterday, Stockholm",
      },
      {
        id: "3",
        kind: "computer",
        name: "Windows, Chrome",
        text: "2 December, Berlin",
      },
    ],
  },
  notifications: {
    topics: [
      {
        id: "payments",
        title: "Payments",
        text: "When money arrives",
        email: true,
        phone: true,
      },
      {
        id: "payouts",
        title: "Payouts",
        text: "When they are sent",
        email: true,
        phone: false,
      },
      {
        id: "customers",
        title: "New customers",
        text: "Once a day",
        email: false,
        phone: true,
      },
    ],
    news: false,
    quietHours: true,
  },
  plan: "Pro",
}

export const roles = { owner: "Owner", manager: "Manager", support: "Support" }
export const languages = {
  en: "English",
  fa: "فارسی",
  sv: "Svenska",
  de: "Deutsch",
}
export const timeZones = {
  stockholm: "Stockholm",
  berlin: "Berlin",
  tehran: "Tehran",
  london: "London",
}

const wait = async () => {
  await new Promise((resolve) => setTimeout(resolve, 700))
}

// Your server goes here.
export const sampleActions: SettingsActions = {
  saveProfile: wait,
  addPasskey: wait,
  changePassword: async (current) => {
    await wait()
    if (current !== "sunflower") return "This is not your password."
  },
  setSecondStep: wait,
  signOutDevice: wait,
  signOutOthers: wait,
  setTopic: wait,
  setNews: wait,
  setQuietHours: wait,
  deleteAccount: wait,
  signOut: wait,
}
