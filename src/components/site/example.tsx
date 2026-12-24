"use client"

import * as React from "react"

/**
 * One file by its name, with only its own code. This has to be in a client
 * component: an import() in a server component puts the code of all files in
 * the page.
 */
function loaderOf(load: (name: string) => Promise<{ default: React.FC }>) {
  const loaded = new Map<string, React.LazyExoticComponent<React.FC>>()
  return (name: string) => {
    let part = loaded.get(name)
    if (!part) {
      part = React.lazy(() => load(name))
      loaded.set(name, part)
    }
    return part
  }
}

const getExample = loaderOf((name) => import(`@/examples/${name}`))
const getScene = loaderOf((name) => import(`@/scenes/${name}`))

/** One of src/examples, whose code the site shows too. */
export function Example({ name }: { name: string }) {
  return React.createElement(getExample(name))
}

/** One of src/scenes, which are only there for the pictures of the site. */
export function Scene({ name }: { name: string }) {
  return React.createElement(getScene(name))
}
