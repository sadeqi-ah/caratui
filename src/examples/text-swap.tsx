"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import { TextSwap } from "@/registry/carat/ui/text-swap"

const steps = ["Send", "Sending…", "Sent"]

export default function TextSwapExample() {
  const [step, setStep] = React.useState(0)

  return (
    <Button onClick={() => setStep((step + 1) % steps.length)}>
      <TextSwap>{steps[step]}</TextSwap>
    </Button>
  )
}
