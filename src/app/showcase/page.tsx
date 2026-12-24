import type { Metadata } from "next"

import { Showcase } from "@/components/showcase"

export const metadata: Metadata = {
  title: "Every state",
  robots: { index: false },
}

/** Every component in every state, in light and in dark. For work on Carat. */
export default function ShowcasePage() {
  return <Showcase />
}
