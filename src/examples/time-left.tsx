"use client"

import { TimeLeft } from "@/registry/carat/components/time-left"

// In your app, this comes with the offer.
const until = Date.now() + 5 * 60 * 1000

export default function TimeLeftExample() {
  return (
    <p>
      Expires in <TimeLeft until={until} />
    </p>
  )
}
