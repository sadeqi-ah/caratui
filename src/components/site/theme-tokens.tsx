import { tokenGroups } from "@/docs/setup"
import { presetVariables, type Preset } from "@/lib/preset"

/** Variables of a theme on one element, for a small part of a page. */
export const toStyle = (variables: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(variables).map(([name, value]) => [`--${name}`, value])
  ) as React.CSSProperties

/** Every color of the picked look in both modes. */
export function ThemeTokens({ preset }: { preset: Preset }) {
  const variables = presetVariables(preset)

  return (
    <section
      aria-labelledby="colors"
      className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6"
    >
      <h2
        id="colors"
        className="text-[2rem]/10 font-extrabold sm:text-[2.5rem]/12"
      >
        Every color
      </h2>
      <p className="max-w-190 pt-2 text-[19px]/7 font-medium text-pretty text-muted-foreground">
        The names are those of shadcn, with a few more. On each line: the color
        in light, then in dark.
      </p>
      <div className="grid grid-cols-1 gap-6 pt-8 lg:grid-cols-2">
        {tokenGroups.map(({ title, tokens }) => (
          <section
            key={title}
            aria-label={title}
            className="flex min-w-0 flex-col gap-4 rounded-3xl bg-card p-4 sm:p-6"
          >
            <h3 className="text-[17px]/5 font-semibold">{title}</h3>
            <ul className="flex flex-col gap-4">
              {tokens.map(([name, use]) => (
                <li key={name} className="flex items-center gap-3 sm:gap-4">
                  <span aria-hidden className="flex shrink-0 gap-2">
                    {(["light", "dark"] as const).map((mode) => (
                      <span
                        key={mode}
                        style={toStyle(variables[mode])}
                        className="flex h-10 w-11 items-center justify-center rounded-xl bg-background"
                      >
                        <span
                          className="size-6 rounded-full"
                          style={{ backgroundColor: `var(--${name})` }}
                        />
                      </span>
                    ))}
                  </span>
                  <span className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-4">
                    <code className="font-mono text-sm/[22px] sm:w-48 sm:shrink-0">
                      --{name}
                    </code>
                    <span className="text-[15px]/5 font-medium text-muted-foreground">
                      {use}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
