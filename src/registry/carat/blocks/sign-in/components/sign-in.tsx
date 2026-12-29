"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  getStrength,
  sampleActions,
  SamplePicture,
  shortestPassword,
  strengthLabels,
  type Answer,
  type CodeReason,
  type SignInActions,
} from "@/registry/carat/blocks/sign-in/components/sign-in-sample"
import { Button } from "@/registry/carat/ui/button"
import { CodeInput } from "@/registry/carat/ui/code-input"
import {
  Field,
  FieldAction,
  FieldError,
  FieldGroup,
  FieldHeader,
  FieldLabel,
} from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"
import {
  PasswordInput,
  PasswordStrength,
} from "@/registry/carat/ui/password-input"

export type SignInStep =
  "email" | "code" | "password" | "create" | "new-password" | "done"

type FieldName = "name" | "email" | "password" | "code"
type Problem = { in: FieldName | "other-ways"; text: string }

// Before a person can ask for another code.
const secondsToWait = 30

const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text.trim())

/** Sign in, a new account and a forgotten password, one small step at a time. */
export function SignIn({
  className,
  appName = "Nova Shop",
  logo = <SampleLogo />,
  picture = <SamplePicture />,
  defaultStep = "email",
  defaultEmail = "",
  actions = sampleActions,
  onDone,
}: {
  className?: string
  appName?: string
  logo?: React.ReactNode
  /** Beside the form where there is room. Null for none. */
  picture?: React.ReactNode
  /** Such as "create", for a link to a new account. */
  defaultStep?: Exclude<SignInStep, "code" | "new-password" | "done">
  defaultEmail?: string
  /** Your server. The sample one takes the code 481920. */
  actions?: SignInActions
  /** Go to your app here. Without it, the last step says that it worked. */
  onDone?: () => void
}) {
  const [step, setStep] = React.useState<SignInStep>(defaultStep)
  const [reason, setReason] = React.useState<CodeReason>("sign-in")
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState(defaultEmail)
  const [password, setPassword] = React.useState("")
  const [code, setCode] = React.useState("")
  // How many codes were sent, which starts the time again.
  const [codesSent, setCodesSent] = React.useState(0)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [problem, setProblem] = React.useState<Problem | null>(null)
  const formRef = React.useRef<HTMLFormElement>(null)
  const shownStep = React.useRef(step)
  // An answer that comes after the person went elsewhere is not used.
  const run = React.useRef(0)

  React.useEffect(
    () => () => {
      run.current++
    },
    []
  )

  // The first field of a new step gets the focus, but not when the page loads.
  React.useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    const form = formRef.current
    const target =
      form?.querySelector<HTMLElement>("input:not([hidden])") ??
      form?.querySelector<HTMLElement>("h1")
    target?.focus()
  }, [step])

  React.useEffect(() => {
    if (!problem) return
    formRef.current
      ?.querySelector<HTMLElement>("input[aria-invalid=true]")
      ?.focus()
  }, [problem])

  const goTo = (next: SignInStep) => {
    run.current++
    setBusy(null)
    setProblem(null)
    setCode("")
    // It stays while a new account waits for its code.
    if (next !== "code" && next !== "create") setPassword("")
    setStep(next)
  }

  const start = async (
    what: string,
    where: Problem["in"],
    work: () => Answer,
    onSuccess: () => void
  ) => {
    if (busy) return
    const id = ++run.current
    setBusy(what)
    setProblem(null)
    let text: string | void
    try {
      text = await work()
    } catch {
      text = "Something went wrong. Try again."
    }
    if (id !== run.current) return
    setBusy(null)
    if (text) {
      setCode("")
      setProblem({ in: where, text })
    } else onSuccess()
  }

  const finish = () => {
    if (onDone) onDone()
    else goTo("done")
  }

  const showCode = (reason: CodeReason) => {
    setReason(reason)
    setCodesSent((sent) => sent + 1)
    goTo("code")
  }

  const sendCode = (what: string, where: Problem["in"], reason: CodeReason) =>
    start(
      what,
      where,
      () => actions.sendCode(email.trim(), reason),
      () => showCode(reason)
    )

  const checkCode = (code: string) =>
    start(
      "submit",
      "code",
      () => actions.checkCode(email.trim(), code, reason),
      () => (reason === "new-password" ? goTo("new-password") : finish())
    )

  const submit = {
    email: () => {
      if (!isEmail(email))
        return setProblem({ in: "email", text: "Write your whole email." })
      sendCode("submit", "email", "sign-in")
    },
    code: () => {},
    password: () => {
      if (!password)
        return setProblem({ in: "password", text: "Write your password." })
      start(
        "submit",
        "password",
        () => actions.signIn(email.trim(), password),
        finish
      )
    },
    create: () => {
      if (!name.trim())
        return setProblem({ in: "name", text: "Write your name." })
      if (!isEmail(email))
        return setProblem({ in: "email", text: "Write your whole email." })
      if (password.length < shortestPassword)
        return setProblem({ in: "password", text: strengthLabels[1] })
      start(
        "submit",
        "email",
        () =>
          actions.createAccount({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        () => showCode("new-account")
      )
    },
    "new-password": () => {
      if (password.length < shortestPassword)
        return setProblem({ in: "password", text: strengthLabels[1] })
      start(
        "submit",
        "password",
        () => actions.setPassword(email.trim(), password),
        finish
      )
    },
    done: () => {},
  }[step]

  const problemIn = (where: Problem["in"]) =>
    problem?.in === where ? problem.text : undefined

  const clearProblem = () => setProblem(null)

  const emailField = (
    <TextField
      label="Email"
      type="email"
      inputMode="email"
      // Where a password manager looks for the name of the account.
      autoComplete="username"
      autoCapitalize="none"
      spellCheck={false}
      placeholder="you@example.com"
      value={email}
      problem={problemIn("email")}
      readOnly={busy !== null}
      onChange={(event) => {
        setEmail(event.target.value)
        clearProblem()
      }}
    />
  )

  const newPasswordField = (
    <NewPasswordField
      value={password}
      problem={problemIn("password")}
      readOnly={busy !== null}
      onChange={(event) => {
        setPassword(event.target.value)
        clearProblem()
      }}
    />
  )

  // Ties a password to its account in a password manager.
  const accountForManager = (
    <input type="email" autoComplete="username" value={email} readOnly hidden />
  )

  const submitButton = (label: string) => (
    <Button
      type="submit"
      loading={busy === "submit"}
      disabled={busy !== null}
      className="w-full"
    >
      {label}
    </Button>
  )

  const screens: Record<SignInStep, ScreenProps> = {
    email: {
      icon: logo,
      title: "Welcome back",
      text: `Sign in to ${appName}`,
      children: (
        <>
          <div className="flex flex-col gap-3">
            {emailField}
            {submitButton("Continue")}
          </div>
          {(actions.signInWithPasskey || actions.signInWithWallet) && (
            <>
              <div className="flex items-center gap-3 text-[13px]/[18px] font-bold text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                or
              </div>
              <div className="flex flex-col gap-2">
                {actions.signInWithPasskey && (
                  <Button
                    type="button"
                    variant="secondary"
                    loading={busy === "passkey"}
                    disabled={busy !== null}
                    onClick={() =>
                      start(
                        "passkey",
                        "other-ways",
                        actions.signInWithPasskey!,
                        finish
                      )
                    }
                  >
                    <PasskeyGlyph />
                    Use a passkey
                  </Button>
                )}
                {actions.signInWithWallet && (
                  <Button
                    type="button"
                    variant="secondary"
                    loading={busy === "wallet"}
                    disabled={busy !== null}
                    onClick={() =>
                      start(
                        "wallet",
                        "other-ways",
                        actions.signInWithWallet!,
                        finish
                      )
                    }
                  >
                    <WalletGlyph />
                    Connect a wallet
                  </Button>
                )}
                <FieldError className="text-center">
                  {problemIn("other-ways")}
                </FieldError>
              </div>
            </>
          )}
        </>
      ),
      footer: (
        <>
          New here?
          <FieldAction className="text-[15px]/5" onClick={() => goTo("create")}>
            Create an account
          </FieldAction>
        </>
      ),
    },
    code: {
      icon: <RoundGlyph icon={<MailGlyph />} />,
      title: "Look in your email",
      text: (
        <>
          We sent a code to <bdi className="break-words">{email.trim()}</bdi>
        </>
      ),
      onBack: () =>
        goTo(
          {
            "sign-in": "email",
            "new-account": "create",
            "new-password": "password",
          }[reason] as SignInStep
        ),
      children: (
        <CodeField
          value={code}
          problem={problemIn("code")}
          isChecking={busy === "submit"}
          isBusy={busy !== null}
          onValueChange={(value) => {
            setCode(value)
            if (value) clearProblem()
          }}
          onComplete={checkCode}
        >
          <SendAgain
            key={codesSent}
            isAgain={codesSent > 1}
            loading={busy === "again"}
            disabled={busy !== null}
            onClick={() =>
              start(
                "again",
                "code",
                () => actions.sendCode(email.trim(), reason),
                () => {
                  setCode("")
                  setCodesSent((sent) => sent + 1)
                  formRef.current?.querySelector("input")?.focus()
                }
              )
            }
          />
        </CodeField>
      ),
      footer: reason === "sign-in" && (
        <FieldAction className="text-[15px]/5" onClick={() => goTo("password")}>
          Use your password
        </FieldAction>
      ),
    },
    password: {
      title: "Your password",
      text: (
        <>
          For <bdi className="break-words">{email.trim()}</bdi>
        </>
      ),
      onBack: () => goTo("email"),
      children: (
        <>
          {accountForManager}
          <PasswordField
            value={password}
            problem={problemIn("password")}
            readOnly={busy !== null}
            onChange={(event) => {
              setPassword(event.target.value)
              clearProblem()
            }}
            onForgot={() => sendCode("forgot", "password", "new-password")}
            isForgotDisabled={busy !== null}
          />
          {submitButton("Sign in")}
        </>
      ),
      footer: (
        <FieldAction
          className="text-[15px]/5"
          disabled={busy !== null}
          onClick={() => sendCode("code", "password", "sign-in")}
        >
          Send a code instead
        </FieldAction>
      ),
    },
    create: {
      title: "Create your account",
      text: "It takes about a minute",
      children: (
        <>
          <FieldGroup className="gap-4">
            <TextField
              label="Name"
              autoComplete="name"
              value={name}
              problem={problemIn("name")}
              readOnly={busy !== null}
              onChange={(event) => {
                setName(event.target.value)
                clearProblem()
              }}
            />
            {emailField}
            {newPasswordField}
          </FieldGroup>
          <div className="flex flex-col gap-3">
            {submitButton("Create account")}
            <p className="px-2 text-center text-xs/4 font-medium text-balance text-muted-foreground [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:text-foreground">
              By going on you accept the <a href="#terms">terms</a> and the{" "}
              <a href="#privacy">privacy policy</a>.
            </p>
          </div>
        </>
      ),
      footer: (
        <>
          Have an account?
          <FieldAction className="text-[15px]/5" onClick={() => goTo("email")}>
            Sign in
          </FieldAction>
        </>
      ),
    },
    "new-password": {
      icon: <RoundGlyph icon={<LockGlyph />} />,
      title: "A new password",
      text: "The old one stops working.",
      onBack: () => goTo("password"),
      children: (
        <>
          {accountForManager}
          {newPasswordField}
          {submitButton("Save and sign in")}
        </>
      ),
    },
    done: {
      icon: <RoundGlyph tone="success" icon={<CheckGlyph />} />,
      title: "You are signed in",
      text: "Your app opens here.",
      children: (
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() => goTo("email")}
        >
          Start again
        </Button>
      ),
    },
  }

  return (
    <div
      data-slot="sign-in"
      className={cn(
        "@container/sign-in flex w-full bg-background text-foreground",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 @3xl/sign-in:p-3">
        <Screen
          key={step}
          ref={formRef}
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
          {...screens[step]}
        />
        {picture && (
          <div
            aria-hidden
            className="hidden w-[46%] shrink-0 items-center justify-center rounded-[var(--radius-card,24px)] bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] p-7 @3xl/sign-in:flex"
          >
            {picture}
          </div>
        )}
      </div>
    </div>
  )
}

type ScreenProps = {
  icon?: React.ReactNode
  title: string
  text: React.ReactNode
  onBack?: () => void
  footer?: React.ReactNode
  children: React.ReactNode
}

function Screen({
  ref,
  icon,
  title,
  text,
  onBack,
  onSubmit,
  footer,
  children,
}: ScreenProps & {
  ref: React.Ref<HTMLFormElement>
  onSubmit: React.FormEventHandler<HTMLFormElement>
}) {
  const titleId = React.useId()

  return (
    <main className="flex min-w-0 flex-1 flex-col items-center px-4 pt-[calc(1rem+var(--tg-safe-area-inset-top,env(safe-area-inset-top,0px)))] pb-[calc(1.5rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))]">
      <div className="h-9 w-full">
        {onBack && (
          <Button
            size="icon-sm"
            variant="secondary"
            aria-label="Back"
            onClick={onBack}
          >
            <IconPlaceholder
              hugeicons="ArrowLeft01Icon"
              lucide="ChevronLeftIcon"
              tabler="IconChevronLeft"
              phosphor="CaretLeftIcon"
              remixicon="RiArrowLeftSLine"
              aria-hidden
              className="rtl:-scale-x-100"
            />
          </Button>
        )}
      </div>
      <form
        ref={ref}
        noValidate
        aria-labelledby={titleId}
        onSubmit={onSubmit}
        className="my-auto flex w-full max-w-80 flex-col gap-5 py-6 duration-300 ease-out motion-safe:transition-[opacity,translate] motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0"
      >
        <div className="flex flex-col items-center gap-1 text-center text-balance @3xl/sign-in:items-start @3xl/sign-in:text-start">
          {icon && <div className="mb-3">{icon}</div>}
          <h1
            id={titleId}
            tabIndex={-1}
            className="text-[26px]/8.5 font-extrabold outline-hidden"
          >
            {title}
          </h1>
          <p className="max-w-full text-[15px]/5 font-medium text-muted-foreground">
            {text}
          </p>
        </div>
        {children}
      </form>
      <div className="flex min-h-5 flex-wrap items-center justify-center gap-x-1.5 text-[15px]/5 font-medium text-muted-foreground">
        {footer}
      </div>
    </main>
  )
}

type TextFieldProps = React.ComponentProps<"input"> & {
  label: string
  problem?: string
}

function TextField({ label, problem, ...props }: TextFieldProps) {
  const id = React.useId()

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        aria-invalid={problem !== undefined}
        aria-describedby={problem ? `${id}-error` : undefined}
        {...props}
      />
      <FieldError id={`${id}-error`}>{problem}</FieldError>
    </Field>
  )
}

function PasswordField({
  problem,
  onForgot,
  isForgotDisabled,
  ...props
}: Omit<TextFieldProps, "label" | "type"> & {
  onForgot: () => void
  isForgotDisabled: boolean
}) {
  const id = React.useId()

  return (
    <Field>
      <FieldHeader>
        <FieldLabel htmlFor={id}>Password</FieldLabel>
        <FieldAction disabled={isForgotDisabled} onClick={onForgot}>
          Forgot it?
        </FieldAction>
      </FieldHeader>
      <PasswordInput
        id={id}
        aria-invalid={problem !== undefined}
        aria-describedby={problem ? `${id}-error` : undefined}
        {...props}
      />
      <FieldError id={`${id}-error`}>{problem}</FieldError>
    </Field>
  )
}

function NewPasswordField({
  value,
  problem,
  ...props
}: Omit<TextFieldProps, "label" | "type" | "value"> & { value: string }) {
  const id = React.useId()
  const strength = getStrength(value)

  return (
    <Field>
      <FieldLabel htmlFor={id}>Password</FieldLabel>
      <PasswordInput
        id={id}
        autoComplete="new-password"
        value={value}
        aria-invalid={problem !== undefined}
        aria-describedby={`${id}-hint`}
        {...props}
      />
      {problem ? (
        <FieldError id={`${id}-hint`}>{problem}</FieldError>
      ) : (
        <PasswordStrength
          id={`${id}-hint`}
          value={strength}
          label={strengthLabels[strength]}
        />
      )}
    </Field>
  )
}

function CodeField({
  value,
  problem,
  isChecking,
  isBusy,
  onValueChange,
  onComplete,
  children,
}: {
  value: string
  problem?: string
  isChecking: boolean
  isBusy: boolean
  onValueChange: (value: string) => void
  onComplete: (value: string) => void
  children: React.ReactNode
}) {
  const id = React.useId()

  return (
    <div className="flex flex-col items-center gap-4 @3xl/sign-in:items-start">
      <CodeInput
        split={0}
        aria-label="Code from your email"
        aria-invalid={problem !== undefined}
        aria-describedby={problem ? `${id}-error` : undefined}
        aria-busy={isChecking || undefined}
        readOnly={isBusy}
        value={value}
        onValueChange={(value) => {
          if (!isBusy) onValueChange(value)
        }}
        onComplete={onComplete}
      />
      <FieldError id={`${id}-error`} className="px-0">
        {problem}
      </FieldError>
      {isChecking ? (
        <p
          role="status"
          className="flex h-8 items-center text-[15px]/5 font-medium text-muted-foreground"
        >
          Checking your code
        </p>
      ) : (
        children
      )}
    </div>
  )
}

/** Waits a while before it can be pressed. */
function SendAgain({
  isAgain,
  ...props
}: {
  /** The code on its way is not the first one. */
  isAgain: boolean
} & Pick<
  React.ComponentProps<typeof Button>,
  "loading" | "disabled" | "onClick"
>) {
  const [left, setLeft] = React.useState(secondsToWait)

  React.useEffect(() => {
    // From the clock, because a page in the background counts slowly.
    const end = Date.now() + secondsToWait * 1000
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(left)
      if (left === 0) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex min-h-8 flex-wrap items-center justify-center gap-x-1.5 text-[15px]/5 font-medium text-muted-foreground">
      <span role="status">
        {isAgain ? "We sent a new one." : "Nothing came?"}
      </span>
      {left > 0 ? (
        <span>
          Send again in{" "}
          <bdi dir="ltr" className="tabular-nums">
            0:{String(left).padStart(2, "0")}
          </bdi>
        </span>
      ) : (
        <Button type="button" variant="link" size="sm" {...props}>
          Send again
        </Button>
      )}
    </div>
  )
}

function RoundGlyph({
  icon,
  tone = "primary",
}: {
  icon: React.ReactNode
  tone?: "primary" | "success"
}) {
  return (
    <span
      className={cn(
        "flex size-14 items-center justify-center rounded-full [&_svg]:size-7",
        tone === "success"
          ? "bg-[color-mix(in_srgb,var(--success,var(--primary))_20%,transparent)] text-[color:var(--success,var(--primary))]"
          : "bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))] text-[color:var(--primary-tint-foreground,var(--primary))]"
      )}
    >
      {icon}
    </span>
  )
}

// Your logo goes here.
function SampleLogo() {
  return (
    <span className="flex size-14 items-center justify-center rounded-[var(--radius-row,18px)] bg-primary text-primary-foreground">
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden
        className="size-7"
      >
        <path d="M12 2.5c.7 0 1.3.4 1.6 1l2.2 4.3 4.8.8c1.5.2 2 2 1 3l-3.4 3.5.7 4.8c.2 1.5-1.3 2.6-2.6 1.9L12 19.6l-4.3 2.200c-1.300.7-2.800-.4-2.600-1.900l.7-4.800-3.400-3.500c-1-1-.5-2.800 1-3l4.800-.8 2.200-4.300c.3-.6.9-1 1.600-1Z" />
      </svg>
    </span>
  )
}

function PasskeyGlyph() {
  return (
    <IconPlaceholder
      hugeicons="FingerPrintIcon"
      lucide="FingerprintIcon"
      tabler="IconFingerprint"
      phosphor="FingerprintIcon"
      remixicon="RiFingerprintLine"
      aria-hidden
    />
  )
}

function WalletGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Wallet01Icon"
      lucide="WalletIcon"
      tabler="IconWallet"
      phosphor="WalletIcon"
      remixicon="RiWalletLine"
      aria-hidden
    />
  )
}

function MailGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Mail01Icon"
      lucide="MailIcon"
      tabler="IconMail"
      phosphor="EnvelopeSimpleIcon"
      remixicon="RiMailLine"
      aria-hidden
    />
  )
}

function LockGlyph() {
  return (
    <IconPlaceholder
      hugeicons="SquareLock02Icon"
      lucide="LockIcon"
      tabler="IconLock"
      phosphor="LockIcon"
      remixicon="RiLockLine"
      aria-hidden
    />
  )
}

function CheckGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Tick02Icon"
      lucide="CheckIcon"
      tabler="IconCheck"
      phosphor="CheckIcon"
      remixicon="RiCheckLine"
      aria-hidden
    />
  )
}
