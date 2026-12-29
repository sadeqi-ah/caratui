import type { IconLibraryName } from "@/lib/icon-libraries"

/** The npm packages of each icon library, since shadcn does not install them. */
export const iconPackages: Record<IconLibraryName, string> = {
  hugeicons: "@hugeicons/react @hugeicons/core-free-icons",
  lucide: "lucide-react",
  tabler: "@tabler/icons-react",
  phosphor: "@phosphor-icons/react",
  remixicon: "@remixicon/react",
}

/** Null is the color of the style. */
export const themeColors = [
  { name: "Blue", value: null, show: "var(--style-primary, #1D95E7)" },
  { name: "Green", value: "#1B8553", show: "#1B8553" },
  { name: "Purple", value: "#7A5AF0", show: "#7A5AF0" },
  { name: "Orange", value: "#CC5320", show: "#CC5320" },
  { name: "Gray", value: "#5F6875", show: "#5F6875" },
]

/** The family is how this site shows it, and the item is what to install. */
export const themeFonts = [
  {
    id: "nunito-sans",
    name: "Nunito Sans",
    family: "var(--font-nunito-sans)",
    item: "font-nunito-sans",
  },
  { id: "inter", name: "Inter", family: "var(--font-inter)", item: "font-inter" },
  {
    id: "vazirmatn",
    name: "Vazirmatn",
    family: "var(--font-vazirmatn)",
    item: "font-vazirmatn",
  },
  { id: "app", name: "Font of your app", family: "system-ui", item: null },
]

type Token = [name: string, use: string]

/** What each color is for. The values are in registry.json. */
export const tokenGroups: { title: string; tokens: Token[] }[] = [
  {
    title: "Surfaces",
    tokens: [
      ["background", "The page"],
      ["card", "Cards and lists"],
      ["popover", "Menus and small windows"],
      ["field-page", "Inputs on the page"],
      ["field", "Inputs on a card"],
    ],
  },
  {
    title: "Your color",
    tokens: [
      ["primary", "The main button and charts"],
      ["primary-soft", "The soft button"],
      ["primary-tint", "What is chosen"],
      ["link", "Links"],
      ["ring", "Keyboard focus"],
    ],
  },
  {
    title: "Text and buttons",
    tokens: [
      ["foreground", "Text"],
      ["muted-foreground", "Text that matters less"],
      ["secondary", "The second button"],
      ["accent", "Under the pointer"],
      ["destructive", "What cannot be undone"],
    ],
  },
  {
    title: "Status",
    tokens: [
      ["success", "It worked, or a price went up"],
      ["danger", "It failed, or a price went down"],
      ["warning", "Look before you go on"],
      ["info", "Good to know"],
      ["skeleton", "Still loading"],
    ],
  },
]
