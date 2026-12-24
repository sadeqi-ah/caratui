import { Code, Prose } from "@/components/site/code-block"
import type { Part } from "@/docs/props"

const columns = "sm:grid-cols-[8.5rem_minmax(0,1fr)_7rem]"

/** The props of every part, and what else it takes. */
export function PropsTable({ parts }: { parts: Part[] }) {
  const withProps = parts.filter((part) => part.props.length)
  const others = parts.filter((part) => !part.props.length)

  return (
    <div className="flex flex-col gap-8">
      {withProps.map((part) => (
        <section key={part.name} className="flex flex-col gap-3">
          {parts.length > 1 && (
            <h3 className="font-mono text-base/6 font-medium">{part.name}</h3>
          )}
          {part.text && (
            <p className="text-pretty text-muted-foreground">
              <Prose>{part.text.replace(/\n/g, " ")}</Prose>
            </p>
          )}
          <div className="flex flex-col gap-5 rounded-3xl bg-card p-5 sm:gap-4 sm:px-6">
            <div
              aria-hidden
              className={`hidden gap-4 text-[15px]/5 text-muted-foreground sm:grid ${columns}`}
            >
              <span>Name</span>
              <span>Type</span>
              <span>Default</span>
            </div>
            <ul className="flex flex-col gap-5 font-mono text-sm/[22px] sm:gap-4">
              {part.props.map((prop) => (
                <li
                  key={prop.name}
                  className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 ${columns}`}
                >
                  <span className="[overflow-wrap:anywhere] text-link">
                    {prop.name}
                    {prop.required && (
                      <span className="block font-sans text-[13px]/[18px] text-muted-foreground">
                        Required
                      </span>
                    )}
                  </span>
                  <span className="[overflow-wrap:anywhere] text-muted-foreground sm:order-last">
                    {prop.default && (
                      <>
                        <span className="sr-only">Default: </span>
                        {prop.default}
                      </>
                    )}
                  </span>
                  <span className="col-span-2 min-w-0 [overflow-wrap:anywhere] sm:col-span-1">
                    {prop.type}
                    {prop.text && (
                      <span className="mt-1 block font-sans text-[15px]/[22px] text-pretty text-muted-foreground">
                        <Prose>{prop.text.replace(/\n/g, " ")}</Prose>
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {part.element && (
            <p className="text-[15px]/[22px] text-muted-foreground">
              And everything a{" "}
              <span className="font-mono text-sm">
                <Code>{`<${part.element} />`}</Code>
              </span>{" "}
              takes.
            </p>
          )}
        </section>
      ))}
      {others.length > 0 && (
        <p className="text-pretty text-muted-foreground">
          {withProps.length ? "The other parts have" : "It has"} no props of{" "}
          {withProps.length ? "their" : "its"} own:{" "}
          {others.map((part, index) => (
            <span key={part.name}>
              {index > 0 && ", "}
              <span className="font-mono text-sm text-foreground">
                {part.name}
              </span>
            </span>
          ))}
          .
        </p>
      )}
    </div>
  )
}
