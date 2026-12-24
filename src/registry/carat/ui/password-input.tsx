"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { IconPlaceholder } from "@/components/icon-placeholder"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/carat/ui/input-group"

/**
 * Set autoComplete to "new-password" where people choose one, so their password
 * manager offers a strong one.
 */
function PasswordInput({
  className,
  showLabel = "Show password",
  hideLabel = "Hide password",
  autoComplete = "current-password",
  disabled,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & {
  /** The names of the button, for screen readers. */
  showLabel?: string
  hideLabel?: string
}) {
  const [isShown, setIsShown] = React.useState(false)

  return (
    <InputGroup data-slot="password-input" className={className}>
      <InputGroupInput
        type={isShown ? "text" : "password"}
        autoComplete={autoComplete}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <button
          type="button"
          aria-label={isShown ? hideLabel : showLabel}
          disabled={disabled}
          // The focus stays in the field, and a keyboard on the screen open.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setIsShown(!isShown)}
          className="relative flex size-8 cursor-pointer items-center justify-center rounded-full outline-hidden transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 [&_svg]:size-5"
        >
          {isShown ? (
            <IconPlaceholder
              hugeicons="ViewOffSlashIcon"
              lucide="EyeOffIcon"
              tabler="IconEyeOff"
              phosphor="EyeSlashIcon"
              remixicon="RiEyeOffLine"
              aria-hidden
            />
          ) : (
            <IconPlaceholder
              hugeicons="ViewIcon"
              lucide="EyeIcon"
              tabler="IconEye"
              phosphor="EyeIcon"
              remixicon="RiEyeLine"
              aria-hidden
            />
          )}
        </button>
      </InputGroupAddon>
    </InputGroup>
  )
}

const strengths = [
  { bar: "", text: "text-muted-foreground" },
  {
    bar: "bg-[var(--danger,var(--destructive))]",
    text: "text-[color:var(--danger,var(--destructive))]",
  },
  {
    bar: "bg-[var(--warning,var(--primary))]",
    text: "text-[color:var(--warning,var(--foreground))]",
  },
  {
    bar: "bg-[var(--success,var(--primary))]",
    text: "text-[color:var(--success,var(--primary))]",
  },
]

/** You decide how strong a password is, with a library or your own rules. */
function PasswordStrength({
  className,
  value,
  label,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** From 0, for an empty field, to 4. */
  value: 0 | 1 | 2 | 3 | 4
  /** The same in a word, such as "Strong". */
  label?: string
}) {
  const strength = strengths[Math.min(value, 3)]

  return (
    <div
      data-slot="password-strength"
      className={cn("flex flex-col gap-1.5 px-4", className)}
      {...props}
    >
      <div aria-hidden className="flex gap-1">
        {[1, 2, 3, 4].map((part) => (
          <span
            key={part}
            className={cn(
              "h-1 flex-1 rounded-full bg-secondary transition-colors duration-200",
              part <= value && strength.bar
            )}
          />
        ))}
      </div>
      <p
        role="status"
        className={cn("min-h-4 text-xs/4 font-semibold", strength.text)}
      >
        {label}
      </p>
    </div>
  )
}

/** What a password needs, one PasswordRule for each. */
function PasswordRules({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="password-rules"
      className={cn("flex flex-col gap-2 px-4", className)}
      {...props}
    />
  )
}

function PasswordRule({
  className,
  isMet,
  metLabel = "Done",
  children,
  ...props
}: React.ComponentProps<"li"> & {
  isMet: boolean
  /** What a screen reader says after a rule that is met. */
  metLabel?: string
}) {
  return (
    <li
      data-slot="password-rule"
      className={cn(
        "flex items-start gap-2 text-[15px]/5 font-medium transition-colors duration-200",
        !isMet && "text-muted-foreground",
        className
      )}
      {...props}
    >
      <IconPlaceholder
        hugeicons="Tick02Icon"
        lucide="CheckIcon"
        tabler="IconCheck"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
        aria-hidden
        className={cn(
          "my-0.5 size-4 shrink-0 transition-opacity duration-200",
          isMet ? "text-[color:var(--success,var(--primary))]" : "opacity-40"
        )}
      />
      <span className="min-w-0">
        {children}
        {isMet && <span className="sr-only"> {metLabel}</span>}
      </span>
    </li>
  )
}

export { PasswordInput, PasswordRule, PasswordRules, PasswordStrength }
