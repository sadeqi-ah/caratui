"use client"

import * as React from "react"

import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  Problem,
  RowIcon,
  SavedSwitch,
  useWork,
} from "@/registry/carat/blocks/settings/components/settings-parts"
import type {
  Security,
  SettingsActions,
} from "@/registry/carat/blocks/settings/components/settings-sample"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/carat/ui/alert-dialog"
import { Button } from "@/registry/carat/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/carat/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/carat/ui/field"
import { Input } from "@/registry/carat/ui/input"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSection,
  ItemSectionLabel,
  ItemTitle,
} from "@/registry/carat/ui/item"
import { PasswordInput } from "@/registry/carat/ui/password-input"

const dangerText = "text-[color:var(--danger,var(--destructive))]"
const shortestPassword = 8

/** How people get in, where they are signed in, and how they leave. */
export function SettingsSecurity({
  security,
  actions,
  container,
}: {
  security: Security
  actions: SettingsActions
  container?: HTMLElement | null
}) {
  const [passkey, setPasskey] = React.useState(security.passkey)
  const [password, setPassword] = React.useState(security.password)
  const [devices, setDevices] = React.useState(security.devices)
  const [done, setDone] = React.useState("")
  const { busy, problem, setProblem, run } = useWork()
  const devicesRef = React.useRef<HTMLHeadingElement>(null)
  const others = devices.filter(({ isThis }) => !isThis)

  const signOut = async (id: string | null, name: string) => {
    const isDone = await run(id ?? "others", () =>
      id ? actions.signOutDevice(id) : actions.signOutOthers()
    )
    if (!isDone) return
    setDevices((devices) =>
      devices.filter((device) => device.isThis || (id && device.id !== id))
    )
    setDone(`Signed out of ${name}`)
    // The button that was pressed is gone.
    devicesRef.current?.focus()
  }

  return (
    <div className="flex flex-col gap-5">
      <ItemGroup>
        <Item>
          <RowIcon>
            <PasskeyGlyph />
          </RowIcon>
          <ItemContent>
            <ItemTitle>Passkey</ItemTitle>
            <ItemDescription>
              {passkey ?? "Sign in with your face or finger"}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            {passkey ? (
              <CheckGlyph />
            ) : (
              <Button
                size="sm"
                variant="soft"
                aria-label="Add a passkey"
                loading={busy === "passkey"}
                onClick={async () => {
                  if (await run("passkey", actions.addPasskey))
                    setPasskey("On this device")
                }}
              >
                Add
              </Button>
            )}
          </ItemActions>
        </Item>
        <Item>
          <RowIcon>
            <LockGlyph />
          </RowIcon>
          <ItemContent>
            <ItemTitle>Password</ItemTitle>
            <ItemDescription>{password}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChangePassword
              save={actions.changePassword}
              onSaved={() => setPassword("Changed just now")}
              container={container}
            />
          </ItemActions>
        </Item>
        <Item asChild>
          <label>
            <RowIcon>
              <MailGlyph />
            </RowIcon>
            <ItemContent>
              <ItemTitle>Second step</ItemTitle>
              <ItemDescription>A code by email</ItemDescription>
            </ItemContent>
            <ItemActions>
              <SavedSwitch
                defaultChecked={security.hasSecondStep}
                save={actions.setSecondStep}
                onProblem={setProblem}
              />
            </ItemActions>
          </label>
        </Item>
      </ItemGroup>
      <ItemSection>
        <ItemSectionLabel
          ref={devicesRef}
          tabIndex={-1}
          className="px-4 outline-hidden"
        >
          Where you are signed in
        </ItemSectionLabel>
        <ItemGroup>
          {devices.map(({ id, kind, name, text, isThis }) => (
            <Item key={id}>
              <RowIcon tone="neutral">
                {kind === "phone" ? <PhoneGlyph /> : <LaptopGlyph />}
              </RowIcon>
              <ItemContent>
                <ItemTitle>{name}</ItemTitle>
                <ItemDescription>{text}</ItemDescription>
              </ItemContent>
              {!isThis && (
                <ItemActions>
                  <Button
                    size="sm"
                    variant="link"
                    aria-label={`Sign out of ${name}`}
                    loading={busy === id}
                    disabled={busy !== null}
                    onClick={() => signOut(id, name)}
                    className={dangerText}
                  >
                    Sign out
                  </Button>
                </ItemActions>
              )}
            </Item>
          ))}
        </ItemGroup>
      </ItemSection>
      {others.length > 1 && (
        <Button
          variant="secondary"
          loading={busy === "others"}
          disabled={busy !== null}
          onClick={() => signOut(null, "all other devices")}
        >
          Sign out everywhere else
        </Button>
      )}
      <Problem>{problem}</Problem>
      <span role="status" className="sr-only">
        {done}
      </span>
      <ItemGroup>
        <DeleteAccount
          deleteAccount={actions.deleteAccount}
          container={container}
        />
      </ItemGroup>
    </div>
  )
}

function ChangePassword({
  save,
  onSaved,
  container,
}: {
  save: SettingsActions["changePassword"]
  onSaved: () => void
  container?: HTMLElement | null
}) {
  const [isOpen, setOpen] = React.useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="link" aria-label="Change your password">
          Change
        </Button>
      </DialogTrigger>
      <DialogContent container={container} aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Change your password</DialogTitle>
        </DialogHeader>
        {/* It is inside, so nothing that was typed is still there next time. */}
        <PasswordForm
          save={save}
          onSaved={() => {
            onSaved()
            setOpen(false)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

function PasswordForm({
  save,
  onSaved,
}: {
  save: SettingsActions["changePassword"]
  onSaved: () => void
}) {
  const id = React.useId()
  const [current, setCurrent] = React.useState("")
  const [next, setNext] = React.useState("")
  const [isShort, setShort] = React.useState(false)
  const { busy, problem, setProblem, run } = useWork()

  return (
    <form
      noValidate
      className="contents"
      onSubmit={async (event) => {
        event.preventDefault()
        if (busy) return
        if (next.length < shortestPassword) {
          setShort(true)
          document.getElementById(`${id}-next`)?.focus()
          return
        }
        if (await run("save", () => save(current, next))) onSaved()
        else document.getElementById(`${id}-current`)?.focus()
      }}
    >
      <DialogBody>
        <Field>
          <FieldLabel htmlFor={`${id}-current`}>The one you have</FieldLabel>
          <PasswordInput
            id={`${id}-current`}
            value={current}
            readOnly={busy !== null}
            aria-invalid={problem !== null}
            aria-describedby={problem ? `${id}-problem` : undefined}
            onChange={(event) => {
              setCurrent(event.target.value)
              setProblem(null)
            }}
          />
          <FieldError id={`${id}-problem`}>{problem}</FieldError>
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-next`}>The new one</FieldLabel>
          <PasswordInput
            id={`${id}-next`}
            autoComplete="new-password"
            value={next}
            readOnly={busy !== null}
            aria-invalid={isShort}
            aria-describedby={`${id}-hint`}
            onChange={(event) => {
              setNext(event.target.value)
              setShort(false)
            }}
          />
          {isShort ? (
            <FieldError id={`${id}-hint`}>
              Too short. Use {shortestPassword} characters or more.
            </FieldError>
          ) : (
            <FieldDescription id={`${id}-hint`}>
              {shortestPassword} characters or more.
            </FieldDescription>
          )}
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button type="submit" loading={busy !== null} disabled={!current}>
          Change password
        </Button>
      </DialogFooter>
    </form>
  )
}

const word = "DELETE"

/** Asks for a word, so nobody deletes an account by pressing too fast. */
function DeleteAccount({
  deleteAccount,
  container,
}: {
  deleteAccount: SettingsActions["deleteAccount"]
  container?: HTMLElement | null
}) {
  const id = React.useId()
  const [isOpen, setOpen] = React.useState(false)
  const [text, setText] = React.useState("")
  const { busy, problem, setProblem, run } = useWork()
  const isSure = text.trim().toUpperCase() === word

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (busy) return
        setOpen(open)
        setText("")
        setProblem(null)
      }}
    >
      <Item asChild className={dangerText}>
        <AlertDialogTrigger>
          <RowIcon tone="danger">
            <TrashGlyph />
          </RowIcon>
          <ItemContent>
            <ItemTitle>Delete your account</ItemTitle>
          </ItemContent>
        </AlertDialogTrigger>
      </Item>
      <AlertDialogContent container={container} className="max-w-88">
        <form
          noValidate
          className="contents"
          onSubmit={async (event) => {
            event.preventDefault()
            if (!isSure || busy) return
            if (await run("delete", deleteAccount)) setOpen(false)
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              Your shop, its 48 payments and all customers are gone. You cannot
              get them back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Field>
            <FieldLabel htmlFor={id}>Type {word} to go on</FieldLabel>
            <Input
              id={id}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={text}
              readOnly={busy !== null}
              onChange={(event) => setText(event.target.value)}
            />
            <FieldError>{problem}</FieldError>
          </Field>
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={busy !== null}>
              Keep it
            </AlertDialogCancel>
            <Button
              type="submit"
              variant="destructive"
              loading={busy !== null}
              disabled={!isSure}
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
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

function CheckGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Tick02Icon"
      lucide="CheckIcon"
      tabler="IconCheck"
      phosphor="CheckIcon"
      remixicon="RiCheckLine"
      aria-hidden
      className="size-5 text-[color:var(--success,var(--primary))]"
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

function PhoneGlyph() {
  return (
    <IconPlaceholder
      hugeicons="SmartPhone01Icon"
      lucide="SmartphoneIcon"
      tabler="IconDeviceMobile"
      phosphor="DeviceMobileIcon"
      remixicon="RiSmartphoneLine"
      aria-hidden
    />
  )
}

function LaptopGlyph() {
  return (
    <IconPlaceholder
      hugeicons="LaptopIcon"
      lucide="LaptopIcon"
      tabler="IconDeviceLaptop"
      phosphor="LaptopIcon"
      remixicon="RiMacbookLine"
      aria-hidden
    />
  )
}

function TrashGlyph() {
  return (
    <IconPlaceholder
      hugeicons="Delete02Icon"
      lucide="Trash2Icon"
      tabler="IconTrash"
      phosphor="TrashIcon"
      remixicon="RiDeleteBinLine"
      aria-hidden
    />
  )
}
