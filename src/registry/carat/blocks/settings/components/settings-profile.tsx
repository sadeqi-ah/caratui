"use client"

import * as React from "react"

import {
  languages,
  roles,
  timeZones,
  type Answer,
  type Profile,
} from "@/registry/carat/blocks/settings/components/settings-sample"
import {
  Problem,
  useWork,
} from "@/registry/carat/blocks/settings/components/settings-parts"
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/carat/ui/avatar"
import { Button } from "@/registry/carat/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/carat/ui/field"
import { FileUploadButton } from "@/registry/carat/ui/file-upload"
import { Input } from "@/registry/carat/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/carat/ui/select"

const names: Record<keyof Profile, string> = {
  name: "name",
  role: "role",
  email: "email",
  language: "language",
  timeZone: "time zone",
  picture: "picture",
}

const readPicture = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

/** Nothing is saved while people type. A bar at the end saves all of it. */
export function SettingsProfile({
  profile,
  onSaved,
  save,
  onUnsavedChange,
  container,
}: {
  profile: Profile
  onSaved: (profile: Profile) => void
  save: (profile: Profile) => Answer
  /** Whether there is something to save, for the menu. */
  onUnsavedChange: (isUnsaved: boolean) => void
  container?: HTMLElement | null
}) {
  const id = React.useId()
  const formRef = React.useRef<HTMLFormElement>(null)
  const [draft, setDraft] = React.useState(profile)
  const [wrong, setWrong] = React.useState<"name" | "email" | null>(null)
  const [isJustSaved, setJustSaved] = React.useState(false)
  const { busy, problem, setProblem, run } = useWork()

  const changed = (Object.keys(names) as (keyof Profile)[]).filter(
    (key) => draft[key] !== profile[key]
  )
  const isUnsaved = changed.length > 0

  React.useEffect(() => {
    onUnsavedChange(isUnsaved)
  }, [isUnsaved, onUnsavedChange])

  React.useEffect(() => {
    if (!isJustSaved) return
    const timer = setTimeout(() => setJustSaved(false), 2000)
    return () => clearTimeout(timer)
  }, [isJustSaved])

  const change = (part: Partial<Profile>) => {
    setDraft((draft) => ({ ...draft, ...part }))
    setWrong(null)
    setProblem(null)
    setJustSaved(false)
  }

  // The buttons of the bar go away, so the focus needs another place.
  const keepFocus = () => formRef.current?.focus({ preventScroll: true })

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!isUnsaved || busy) return
    const next = {
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
    }
    const wrong = !next.name
      ? "name"
      : /^\S+@\S+\.\S+$/.test(next.email)
        ? null
        : "email"
    setWrong(wrong)
    if (wrong) {
      document.getElementById(`${id}-${wrong}`)?.focus()
      return
    }
    if (!(await run("save", () => save(next)))) return
    setDraft(next)
    onSaved(next)
    setJustSaved(true)
    keepFocus()
  }

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      noValidate
      aria-label="Profile"
      onSubmit={submit}
      className="flex flex-1 flex-col gap-5 outline-hidden"
    >
      {/* What was sent does not change while it is being saved. */}
      <fieldset disabled={busy !== null} className="contents">
        <div className="flex items-center gap-4">
          <Avatar
            aria-hidden
            className="size-16 text-[26px]/8.5 font-extrabold"
          >
            {draft.picture && <AvatarImage src={draft.picture} alt="" />}
            <AvatarFallback>{draft.name.trim().slice(0, 1)}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
            <FileUploadButton
              accept="image/png,image/jpeg"
              maxSize={5 * 1024 * 1024}
              onFilesAdd={async ([file]) => {
                try {
                  change({ picture: await readPicture(file) })
                } catch {
                  setProblem("This picture could not be opened.")
                }
              }}
              onFilesReject={() =>
                setProblem("Use a PNG or JPG of up to 5 MB.")
              }
            >
              Change picture
            </FileUploadButton>
            <span className="text-[13px]/[18px] font-medium text-muted-foreground">
              PNG or JPG, up to 5 MB
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 items-start gap-x-3 gap-y-5 @3xl/settings:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
            <Input
              id={`${id}-name`}
              autoComplete="name"
              value={draft.name}
              aria-invalid={wrong === "name"}
              aria-describedby={
                wrong === "name" ? `${id}-name-hint` : undefined
              }
              onChange={(event) => change({ name: event.target.value })}
            />
            <FieldError id={`${id}-name-hint`}>
              {wrong === "name" && "Write your name."}
            </FieldError>
          </Field>
          <Choice
            label="Role"
            options={roles}
            value={draft.role}
            onValueChange={(role) => change({ role })}
            container={container}
          />
          <Field className="@3xl/settings:col-span-2">
            <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
            <Input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={draft.email}
              aria-invalid={wrong === "email"}
              aria-describedby={`${id}-email-hint`}
              onChange={(event) => change({ email: event.target.value })}
            />
            {wrong === "email" ? (
              <FieldError id={`${id}-email-hint`}>
                Write your whole email.
              </FieldError>
            ) : (
              <FieldDescription id={`${id}-email-hint`}>
                To change it, we send a code to the new one.
              </FieldDescription>
            )}
          </Field>
          <Choice
            label="Language"
            options={languages}
            value={draft.language}
            onValueChange={(language) => change({ language })}
            container={container}
          />
          <Choice
            label="Time zone"
            options={timeZones}
            value={draft.timeZone}
            onValueChange={(timeZone) => change({ timeZone })}
            container={container}
          />
        </div>
      </fieldset>
      <Problem>{problem}</Problem>
      <div className="sticky bottom-[calc(1rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))] z-10 mt-auto">
        <span role="status" className="sr-only">
          {isJustSaved ? "Saved" : isUnsaved ? "Not saved yet" : ""}
        </span>
        {(isUnsaved || isJustSaved) && (
          <div
            data-surface="card"
            className="flex min-h-14 items-center gap-2 rounded-[calc(var(--radius-card,24px)+4px)] bg-card py-3 ps-5 pe-3 text-card-foreground shadow-[0_4px_24px_rgb(0_0_0/0.08)] duration-300 ease-out motion-safe:transition-[opacity,translate] motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0"
          >
            <span className="min-w-0 flex-1 text-[15px]/5 font-bold">
              {isUnsaved
                ? changed.length === 1
                  ? `You changed your ${names[changed[0]]}`
                  : `You changed ${changed.length} things`
                : "Saved"}
            </span>
            {isUnsaved && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={busy !== null}
                  onClick={() => {
                    change(profile)
                    keepFocus()
                  }}
                >
                  Undo
                </Button>
                <Button type="submit" size="sm" loading={busy !== null}>
                  Save
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </form>
  )
}

function Choice({
  label,
  options,
  value,
  onValueChange,
  container,
}: {
  label: string
  options: Record<string, string>
  value: string
  onValueChange: (value: string) => void
  container?: HTMLElement | null
}) {
  const id = React.useId()

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent container={container}>
          {Object.entries(options).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}
