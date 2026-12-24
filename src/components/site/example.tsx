"use client"

import * as React from "react"

const examples = new Map<string, React.LazyExoticComponent<React.FC>>()

function getExample(name: string) {
  let example = examples.get(name)
  if (!example) {
    example = React.lazy(() => import(`@/examples/${name}`))
    examples.set(name, example)
  }
  return example
}

/**
 * One example by its name, with only its own code. This has to be a client
 * component: an import() in a server component puts the code of all examples in
 * the page.
 */
export function Example({ name }: { name: string }) {
  return React.createElement(getExample(name))
}
