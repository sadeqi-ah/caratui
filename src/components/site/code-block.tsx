import { cn } from "@/lib/utils"
import { CopyButton } from "@/registry/carat/ui/copy-button"

const tokens =
  /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(<\/[\w.]+>|<[A-Za-z][\w.]*|\/>|\b(?:import|from|export|default|function|const|return|type|async|await|new)\b)/g

const colors = ["text-muted-foreground", "text-success", "text-link"]

/** Colors comments, strings, and tags with keywords. Enough for short examples. */
export function Code({ children }: { children: string }) {
  const parts: React.ReactNode[] = []
  let end = 0
  for (const match of children.matchAll(tokens)) {
    const kind = match.slice(1).findIndex(Boolean)
    parts.push(children.slice(end, match.index))
    parts.push(
      <span key={match.index} className={colors[kind]}>
        {match[0]}
      </span>
    )
    end = match.index + match[0].length
  }
  return (
    <code>
      {parts}
      {children.slice(end)}
    </code>
  )
}

/** Scrolls when it is long. The button to copy it belongs beside it. */
export function CodeText({
  children,
  label = "Code",
  className,
}: {
  children: string
  /** What a screen reader calls it. */
  label?: string
  className?: string
}) {
  return (
    <pre
      // A scrolling area has to be reachable with the keyboard.
      tabIndex={0}
      role="group"
      aria-label={label}
      dir="ltr"
      className={cn(
        "overflow-auto font-mono text-sm/[22px] outline-hidden inset-ring-ring [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] focus-visible:inset-ring-2",
        className
      )}
    >
      <Code>{children}</Code>
    </pre>
  )
}

export function CodeBlock({
  children,
  label,
  className,
}: {
  children: string
  label?: string
  className?: string
}) {
  return (
    <div
      data-surface="card"
      className={cn(
        "relative min-w-0 overflow-hidden rounded-[20px] bg-card",
        className
      )}
    >
      <CodeText label={label} className="rounded-[20px] py-5 ps-5 pe-14">
        {children}
      </CodeText>
      {/* Long lines all end beside the button. The scrollbar stays free. */}
      <div
        aria-hidden
        className="pointer-events-none absolute end-0 top-3 bottom-4 w-14 bg-card"
      />
      <CopyButton
        value={children}
        size="icon-sm"
        variant="ghost"
        aria-label="Copy the code"
        className="absolute end-3 top-3.5"
      />
    </div>
  )
}

/** Text with `code` in it. */
export function Prose({ children }: { children: string }) {
  return children.split("`").map((part, index) =>
    index % 2 ? (
      <code
        key={index}
        className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] [overflow-wrap:anywhere]"
      >
        {part}
      </code>
    ) : (
      part
    )
  )
}
