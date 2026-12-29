/** Nothing when it worked, or what to tell the person. */
export type Answer = Promise<string | void>

/** What a code from the email is for. */
export type CodeReason = "sign-in" | "new-account" | "new-password"

export type NewAccount = { name: string; email: string; password: string }

/** What your server does. Leave out a way to sign in that you do not have. */
export type SignInActions = {
  sendCode: (email: string, reason: CodeReason) => Answer
  checkCode: (email: string, code: string, reason: CodeReason) => Answer
  signIn: (email: string, password: string) => Answer
  /** Also sends a code, to check the email. */
  createAccount: (account: NewAccount) => Answer
  /** After a right code. */
  setPassword: (email: string, password: string) => Answer
  signInWithPasskey?: () => Answer
  signInWithWallet?: () => Answer
}

const wait = () => new Promise((resolve) => setTimeout(resolve, 800))

// Your server goes here.
export const sampleActions: SignInActions = {
  sendCode: async () => {
    await wait()
  },
  checkCode: async (_email, code) => {
    await wait()
    if (code !== "481920") return "This code is not right. Try again."
  },
  signIn: async (_email, password) => {
    await wait()
    if (password !== "sunflower")
      return "This password is not right. Try again."
  },
  createAccount: async () => {
    await wait()
  },
  setPassword: async () => {
    await wait()
  },
  signInWithPasskey: async () => {
    await wait()
  },
  signInWithWallet: async () => {
    await wait()
  },
}

export type Strength = 0 | 1 | 2 | 3 | 4

export const shortestPassword = 8

/** A simple rule. A library such as zxcvbn also knows common passwords. */
export function getStrength(password: string): Strength {
  if (!password) return 0
  if (password.length < shortestPassword) return 1
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((kind) =>
    kind.test(password)
  ).length
  if (password.length >= 16 || (password.length >= 12 && kinds > 1)) return 4
  return kinds > 1 ? 3 : 2
}

export const strengthLabels: Record<Strength, string> = {
  0: `Use ${shortestPassword} characters or more.`,
  1: `Too short. Use ${shortestPassword} characters or more.`,
  2: "Easy to guess. Add numbers or more words.",
  3: "Good. A few more letters make it strong.",
  4: "Strong.",
}

/** What stands beside the form on a computer. Show your own product here. */
export function SamplePicture() {
  return (
    <div className="flex w-full max-w-76 flex-col gap-5 text-foreground">
      <div className="flex flex-col rounded-[var(--radius-card,24px)] bg-card p-5">
        <span className="text-[13px]/[18px] font-medium text-muted-foreground">
          Received today
        </span>
        <span className="text-[26px]/8.5 font-extrabold tabular-nums">
          $840.20
        </span>
        <div className="mt-4 flex h-18 items-end gap-1.5">
          {[28, 44, 36, 58, 50, 72, 64].map((height) => (
            <span
              key={height}
              style={{ height }}
              className={
                height === 72
                  ? "flex-1 rounded-md bg-primary"
                  : "flex-1 rounded-md bg-[var(--primary-tint,color-mix(in_srgb,var(--primary)_20%,transparent))]"
              }
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-0.5 text-center text-balance">
        <span className="text-[17px]/5.5 font-bold">
          All of your shop, in one place
        </span>
        <span className="text-[15px]/5 font-medium text-muted-foreground">
          Payments, customers and payouts.
        </span>
      </div>
    </div>
  )
}
