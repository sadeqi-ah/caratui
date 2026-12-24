"use client"

import * as React from "react"

import {
  Passcode,
  PasscodeDescription,
  PasscodeDots,
  PasscodeHeader,
  PasscodeKeypad,
  PasscodeMessage,
  PasscodeTitle,
} from "@/registry/carat/components/passcode"

export default function PasscodeExample() {
  const [passcode, setPasscode] = React.useState("")
  const [wrong, setWrong] = React.useState(false)

  return (
    <Passcode
      aria-label="Passcode"
      value={passcode}
      onValueChange={setPasscode}
      onComplete={(passcode) => setWrong(passcode !== "1234")}
      invalid={wrong}
    >
      <PasscodeHeader>
        <PasscodeTitle>Enter your passcode</PasscodeTitle>
        <PasscodeDescription>In this example it is 1234</PasscodeDescription>
      </PasscodeHeader>
      <PasscodeDots />
      <PasscodeMessage variant={wrong ? "error" : "default"}>
        {wrong && "Wrong passcode. Try again."}
      </PasscodeMessage>
      <PasscodeKeypad />
    </Passcode>
  )
}
