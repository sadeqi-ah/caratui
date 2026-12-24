"use client"

import * as React from "react"

import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import {
  Passcode,
  PasscodeBiometrics,
  PasscodeDescription,
  PasscodeDots,
  PasscodeFooter,
  PasscodeHeader,
  PasscodeKeypad,
  PasscodeMessage,
  PasscodeTitle,
} from "@/registry/carat/components/passcode"

export function PasscodeShowcase() {
  return (
    <section aria-label="Passcode" className="flex flex-col gap-8">
      <h2 className="text-2xl font-extrabold">Passcode</h2>
      {["Light", "Dark"].map((mode) => (
        <Examples key={mode} mode={mode} />
      ))}
    </section>
  )
}

function Examples({ mode }: { mode: string }) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)

  return (
    <section
      ref={setContainer}
      aria-label={`Passcode ${mode}`}
      className={`${mode.toLowerCase()} flex flex-col gap-8 rounded-3xl border border-border bg-background p-5 text-foreground sm:p-10`}
    >
      <h3 className="text-[17px]/5 font-bold">{mode}</h3>
      <div className="flex flex-wrap items-center gap-4">
        <ConfirmDialog container={container} />
        <p className="text-[15px]/5 font-medium text-muted-foreground">
          The passcode of these examples is 1234.
        </p>
      </div>
      <div className="grid gap-12 *:min-w-0 md:grid-cols-2 lg:grid-cols-3">
        <Unlock />
        <Create />
        <Persian />
      </div>
    </section>
  )
}

const allowedTries = 3
const lockTime = 10

/** Stands in for a real check, which must not happen in the page. */
function useUnlock(onUnlock: () => void) {
  const [value, setValue] = React.useState("")
  const [checking, setChecking] = React.useState(false)
  const [tries, setTries] = React.useState(0)
  const [seconds, setSeconds] = React.useState(0)
  const locked = seconds > 0

  React.useEffect(() => {
    if (!locked) return
    const timer = setInterval(() => setSeconds((left) => left - 1), 1000)
    return () => clearInterval(timer)
  }, [locked])

  const complete = async (passcode: string) => {
    setChecking(true)
    await new Promise((resolve) => setTimeout(resolve, 900))
    setChecking(false)
    if (passcode === "1234") {
      setTries(0)
      setValue("")
      onUnlock()
    } else if (tries + 1 === allowedTries) {
      setTries(0)
      setSeconds(lockTime)
    } else {
      setTries(tries + 1)
    }
  }

  const left = allowedTries - tries
  const wrong = !checking && (tries > 0 || locked)

  return {
    props: {
      value,
      onValueChange: setValue,
      onComplete: complete,
      checking,
      invalid: wrong,
      disabled: locked,
    },
    message: (
      <PasscodeMessage variant={wrong ? "error" : "default"}>
        {checking ? (
          "Checking…"
        ) : locked ? (
          <>
            Too many tries. Try again{" "}
            <span className="sr-only">in {lockTime} seconds.</span>
            <span aria-hidden className="tabular-nums">
              in 0:{String(seconds).padStart(2, "0")}.
            </span>
          </>
        ) : wrong ? (
          `Wrong passcode. ${left} ${left === 1 ? "try" : "tries"} left.`
        ) : null}
      </PasscodeMessage>
    ),
  }
}

function Unlock() {
  const [unlocked, setUnlocked] = React.useState(false)
  const { props, message } = useUnlock(() => setUnlocked(true))

  if (unlocked) {
    return (
      <div className="flex min-h-100 flex-col items-center justify-center gap-4">
        <p className="text-[17px]/5 font-bold">Wallet unlocked</p>
        <Button size="sm" variant="secondary" onClick={() => setUnlocked(false)}>
          Lock it
        </Button>
      </div>
    )
  }

  return (
    <Passcode aria-label="Unlock" {...props}>
      <PasscodeHeader>
        <PasscodeTitle>Enter your passcode</PasscodeTitle>
        <PasscodeDescription>To open your wallet</PasscodeDescription>
      </PasscodeHeader>
      <PasscodeDots />
      {message}
      <PasscodeKeypad>
        <PasscodeBiometrics onClick={() => setUnlocked(true)} />
      </PasscodeKeypad>
      <PasscodeFooter>
        <Button size="sm" variant="link">
          Forgot passcode?
        </Button>
      </PasscodeFooter>
    </Passcode>
  )
}

function Create() {
  const [value, setValue] = React.useState("")
  const [first, setFirst] = React.useState("")
  const [state, setState] = React.useState<"new" | "different" | "done">("new")

  return (
    <Passcode
      aria-label="Create a passcode"
      length={6}
      value={value}
      onValueChange={setValue}
      invalid={state === "different"}
      onComplete={(passcode) => {
        if (first && passcode !== first) return setState("different")
        setState(first ? "done" : "new")
        setFirst(first ? "" : passcode)
        setValue("")
      }}
    >
      <PasscodeHeader>
        <PasscodeTitle>
          {first ? "Repeat the passcode" : "Create a passcode"}
        </PasscodeTitle>
        <PasscodeDescription>
          {first
            ? "Enter the same six digits"
            : "You’ll use it to open your wallet"}
        </PasscodeDescription>
      </PasscodeHeader>
      <PasscodeDots />
      <PasscodeMessage variant={state === "different" ? "error" : "default"}>
        {state === "different" && "Passcodes don’t match. Try again."}
        {state === "done" && "Passcode created"}
      </PasscodeMessage>
      <PasscodeKeypad />
    </Passcode>
  )
}

function Persian() {
  const [value, setValue] = React.useState("12")

  return (
    <div dir="rtl" lang="fa">
      <Passcode aria-label="رمز" value={value} onValueChange={setValue}>
        <PasscodeHeader>
          <PasscodeTitle>رمز را وارد کنید</PasscodeTitle>
          <PasscodeDescription>برای باز کردن کیف پول</PasscodeDescription>
        </PasscodeHeader>
        <PasscodeDots label={(count, length) => `${count} رقم از ${length}`} />
        <PasscodeMessage />
        <PasscodeKeypad aria-label="صفحه‌کلید" deleteLabel="پاک کردن">
          <PasscodeBiometrics aria-label="ورود با Face ID" />
        </PasscodeKeypad>
        <PasscodeFooter>
          <Button size="sm" variant="link">
            رمز را فراموش کرده‌اید؟
          </Button>
        </PasscodeFooter>
      </Passcode>
    </div>
  )
}

function ConfirmDialog({ container }: { container: HTMLElement | null }) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Confirm transfer</Button>
      </DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Confirm transfer</DialogTitle>
          <DialogDescription>Send 25 GRAM to alex.ton</DialogDescription>
        </DialogHeader>
        <ConfirmBody onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function ConfirmBody({ onDone }: { onDone: () => void }) {
  const { props, message } = useUnlock(onDone)

  return (
    <DialogBody>
      <Passcode aria-label="Passcode" autoFocus className="pt-3" {...props}>
        <PasscodeDots />
        {message}
        <PasscodeKeypad>
          <PasscodeBiometrics onClick={onDone} />
        </PasscodeKeypad>
        <PasscodeFooter>
          <Button size="sm" variant="link">
            Forgot passcode?
          </Button>
        </PasscodeFooter>
      </Passcode>
    </DialogBody>
  )
}
